"""Post-processing and filtering for detections"""
import numpy as np
from typing import List, Dict, Tuple


class DetectionPostProcessor:
    """Smart filtering and validation of detections"""

    # Size constraints (in pixels²) - VERY RELAXED based on real data
    SIZE_CONSTRAINTS = {
        'signature': {'min': 500, 'max': None},      # No upper limit - page coverage filter handles huge bbox
        'stamp': {'min': 2000, 'max': 1500000},      # Real: 894K, 924K - need 1.5M max
        'qr_code': {'min': 300, 'max': 100000}
    }

    # Aspect ratio constraints (width/height) - VERY RELAXED
    ASPECT_RATIO_CONSTRAINTS = {
        'signature': {'min': 0.1, 'max': 10.0},
        'stamp': {'min': 0.8, 'max': 1.3},           # Stamps usually square-ish: 947x945, 955x968
        'qr_code': {'min': 0.8, 'max': 1.2}          # QR codes are square
    }

    # Coverage threshold - filter out detections covering too much of the page
    MAX_PAGE_COVERAGE = 0.5  # 50% of page area

    def __init__(self, image_shape: Tuple[int, int], enable_filtering: bool = True):
        self.height, self.width = image_shape
        self.enable_filtering = enable_filtering

    def process(self, detections: List[Dict]) -> List[Dict]:
        """
        Apply all post-processing filters

        Args:
            detections: Raw detections from models

        Returns:
            Filtered and validated detections
        """
        if not detections:
            return []

        print(f"[POST-PROCESSOR] Input: {len(detections)} detections")

        # DEBUG: Skip filtering if disabled
        if not self.enable_filtering:
            print("[POST-PROCESSOR] Filtering DISABLED - returning all detections")
            return sorted(detections, key=lambda x: x['confidence'], reverse=True)

        # 0. Filter out page-spanning false positives FIRST
        before = len(detections)
        detections = self._filter_page_coverage(detections)
        print(f"[POST-PROCESSOR] Page coverage filter: {before} → {len(detections)}")

        # 1. Size filtering
        before = len(detections)
        detections = self._filter_by_size(detections)
        print(f"[POST-PROCESSOR] Size filter: {before} → {len(detections)}")

        # 2. Aspect ratio filtering
        before = len(detections)
        detections = self._filter_by_aspect_ratio(detections)
        print(f"[POST-PROCESSOR] Aspect ratio filter: {before} → {len(detections)}")

        # 3. Confidence calibration
        detections = self._calibrate_confidence(detections)

        # 4. Spatial reasoning
        detections = self._apply_spatial_reasoning(detections)

        # 5. Border filtering (remove detections too close to borders)
        detections = self._filter_borders(detections)

        # 6. Sort by confidence
        detections = sorted(detections, key=lambda x: x['confidence'], reverse=True)

        return detections

    def _filter_page_coverage(self, detections: List[Dict]) -> List[Dict]:
        """
        Filter out detections that cover too much of the page

        Problem: YOLO sometimes detects the entire page as one object
        Example: bbox [0, 0, 1496, 1236] with low confidence 25.8%
        This is clearly a false positive
        """
        filtered = []
        page_area = self.width * self.height

        for det in detections:
            bbox = det['bbox']
            area = det['area']
            conf = det['confidence']
            cls = det['class']

            # Calculate coverage percentage
            coverage = area / page_area if page_area > 0 else 0

            # Rule 1: If detection covers > 50% of page AND has low confidence
            if coverage > self.MAX_PAGE_COVERAGE:
                if conf < 0.5:  # Low confidence + huge bbox = false positive
                    print(f"[POST-PROCESSOR] REJECTED {cls}: coverage={coverage*100:.1f}%, conf={conf*100:.1f}% - too large & low confidence")
                    continue
                else:
                    print(f"[POST-PROCESSOR] WARNING: Large detection {cls} with coverage={coverage*100:.1f}% but high conf={conf*100:.1f}%")

            # Rule 2: If detection starts at (0,0) or very close to corner
            x1, y1, x2, y2 = bbox
            if (x1 < 10 and y1 < 10) and coverage > 0.3:
                # Starts at top-left corner and covers >30% = likely false positive
                print(f"[POST-PROCESSOR] REJECTED {cls}: starts at corner (0,0) with coverage={coverage*100:.1f}%")
                continue

            filtered.append(det)

        return filtered

    def _filter_by_size(self, detections: List[Dict]) -> List[Dict]:
        """Filter detections by size constraints"""
        filtered = []

        for det in detections:
            cls = det['class']
            area = det['area']

            if cls in self.SIZE_CONSTRAINTS:
                constraints = self.SIZE_CONSTRAINTS[cls]
                min_area = constraints['min']
                max_area = constraints['max']

                # Check minimum
                if area < min_area:
                    print(f"[POST-PROCESSOR] REJECTED {cls}: area={area} px² too small (min: {min_area})")
                    continue

                # Check maximum (if set)
                if max_area is not None and area > max_area:
                    print(f"[POST-PROCESSOR] REJECTED {cls}: area={area} px² too large (max: {max_area})")
                    continue

                # Passed
                filtered.append(det)
            else:
                # Unknown class, keep it
                filtered.append(det)

        return filtered

    def _filter_by_aspect_ratio(self, detections: List[Dict]) -> List[Dict]:
        """Filter detections by aspect ratio"""
        filtered = []

        for det in detections:
            cls = det['class']
            bbox = det['bbox']

            width = bbox[2] - bbox[0]
            height = bbox[3] - bbox[1]

            if height == 0:
                print(f"[POST-PROCESSOR] REJECTED {cls}: height=0")
                continue

            aspect_ratio = width / height

            if cls in self.ASPECT_RATIO_CONSTRAINTS:
                constraints = self.ASPECT_RATIO_CONSTRAINTS[cls]
                if constraints['min'] <= aspect_ratio <= constraints['max']:
                    filtered.append(det)
                else:
                    print(f"[POST-PROCESSOR] REJECTED {cls}: aspect_ratio={aspect_ratio:.2f} (limits: {constraints['min']}-{constraints['max']}), size={width}x{height}")
            else:
                filtered.append(det)

        return filtered

    def _calibrate_confidence(self, detections: List[Dict]) -> List[Dict]:
        """
        Calibrate confidence scores based on multiple factors

        Rules:
        - If multiple models agree → +10% confidence
        - If only one model → -5% confidence
        - If ensemble model → already calibrated
        """
        calibrated = []

        for det in detections:
            conf = det['confidence']

            # Check if from ensemble
            if det.get('model') == 'ensemble':
                num_models = det.get('num_models', 1)
                if num_models >= 2:
                    # Multiple models agreed
                    conf = min(1.0, conf + 0.1)
            elif det.get('model') in ['opencv', 'pyzbar']:
                # Specialized detectors are very reliable
                conf = min(1.0, conf + 0.05)
            else:
                # Single model detection
                conf = max(0.0, conf - 0.05)

            det['confidence'] = conf
            calibrated.append(det)

        return calibrated

    def _apply_spatial_reasoning(self, detections: List[Dict]) -> List[Dict]:
        """
        Apply spatial reasoning rules

        Rules:
        - Signatures often appear near stamps
        - QR codes often in corners
        - Multiple signatures usually aligned
        """
        if not detections:
            return detections

        # Group by class
        by_class = {}
        for det in detections:
            cls = det['class']
            if cls not in by_class:
                by_class[cls] = []
            by_class[cls].append(det)

        # Rule 1: Signatures near stamps
        if 'signature' in by_class and 'stamp' in by_class:
            for sig in by_class['signature']:
                for stamp in by_class['stamp']:
                    distance = self._compute_distance(sig['bbox'], stamp['bbox'])
                    # If signature close to stamp, boost confidence
                    if distance < 200:  # pixels
                        sig['confidence'] = min(1.0, sig['confidence'] + 0.05)

        # Rule 2: QR codes in corners
        if 'qr_code' in by_class:
            for qr in by_class['qr_code']:
                if self._is_in_corner(qr['bbox']):
                    qr['confidence'] = min(1.0, qr['confidence'] + 0.05)

        # Rule 3: Aligned signatures
        if 'signature' in by_class and len(by_class['signature']) > 1:
            signatures = by_class['signature']
            for i, sig1 in enumerate(signatures):
                for sig2 in signatures[i+1:]:
                    if self._are_aligned(sig1['bbox'], sig2['bbox']):
                        sig1['confidence'] = min(1.0, sig1['confidence'] + 0.03)
                        sig2['confidence'] = min(1.0, sig2['confidence'] + 0.03)

        return detections

    def _filter_borders(
        self,
        detections: List[Dict],
        border_margin: int = 10
    ) -> List[Dict]:
        """Remove detections too close to image borders"""
        filtered = []

        for det in detections:
            bbox = det['bbox']
            x1, y1, x2, y2 = bbox

            # Check if touching borders
            if (x1 <= border_margin or
                y1 <= border_margin or
                x2 >= self.width - border_margin or
                y2 >= self.height - border_margin):
                # Reduce confidence for border detections
                det['confidence'] *= 0.8

            filtered.append(det)

        return filtered

    @staticmethod
    def _compute_distance(bbox1: List[int], bbox2: List[int]) -> float:
        """Compute distance between two bounding box centers"""
        center1_x = (bbox1[0] + bbox1[2]) / 2
        center1_y = (bbox1[1] + bbox1[3]) / 2

        center2_x = (bbox2[0] + bbox2[2]) / 2
        center2_y = (bbox2[1] + bbox2[3]) / 2

        distance = np.sqrt((center1_x - center2_x)**2 + (center1_y - center2_y)**2)
        return distance

    def _is_in_corner(
        self,
        bbox: List[int],
        corner_margin: int = 100
    ) -> bool:
        """Check if bbox is in one of the image corners"""
        x1, y1, x2, y2 = bbox

        # Top-left corner
        if x1 < corner_margin and y1 < corner_margin:
            return True

        # Top-right corner
        if x2 > self.width - corner_margin and y1 < corner_margin:
            return True

        # Bottom-left corner
        if x1 < corner_margin and y2 > self.height - corner_margin:
            return True

        # Bottom-right corner
        if x2 > self.width - corner_margin and y2 > self.height - corner_margin:
            return True

        return False

    @staticmethod
    def _are_aligned(
        bbox1: List[int],
        bbox2: List[int],
        threshold: int = 50
    ) -> bool:
        """Check if two bboxes are horizontally or vertically aligned"""
        # Horizontal alignment (same y-coordinate)
        y1_center = (bbox1[1] + bbox1[3]) / 2
        y2_center = (bbox2[1] + bbox2[3]) / 2

        if abs(y1_center - y2_center) < threshold:
            return True

        # Vertical alignment (same x-coordinate)
        x1_center = (bbox1[0] + bbox1[2]) / 2
        x2_center = (bbox2[0] + bbox2[2]) / 2

        if abs(x1_center - x2_center) < threshold:
            return True

        return False
