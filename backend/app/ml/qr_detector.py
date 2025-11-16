"""Specialized QR Code detector using OpenCV + pyzbar"""
import cv2
import numpy as np
from pyzbar import pyzbar
from typing import List, Dict, Optional


class QRDetector:
    """Specialized detector for QR codes using multiple methods"""

    def __init__(self, confidence: float = 0.8):
        self.confidence = confidence
        self.qr_detector = cv2.QRCodeDetector()

    def detect(self, image: np.ndarray) -> List[Dict]:
        """
        Detect QR codes using multiple methods

        Args:
            image: Input image (BGR format)

        Returns:
            List of QR code detections
        """
        print(f"[DEBUG QR] Starting QR detection on image shape: {image.shape}")
        detections = []

        # Method 1: OpenCV QRCodeDetector
        opencv_detections = self._detect_opencv(image)
        print(f"[DEBUG QR] OpenCV found {len(opencv_detections)} QR codes")
        detections.extend(opencv_detections)

        # Method 2: pyzbar (more robust)
        pyzbar_detections = self._detect_pyzbar(image)
        print(f"[DEBUG QR] pyzbar found {len(pyzbar_detections)} QR codes")
        detections.extend(pyzbar_detections)

        # Method 3: Contour-based detection
        contour_detections = self._detect_contours(image)
        print(f"[DEBUG QR] Contour method found {len(contour_detections)} QR codes")
        detections.extend(contour_detections)

        # Remove duplicates
        detections = self._remove_duplicates(detections)
        print(f"[DEBUG QR] Total QR detections after deduplication: {len(detections)}")

        return detections

    def _detect_opencv(self, image: np.ndarray) -> List[Dict]:
        """Detect QR codes using OpenCV"""
        detections = []

        try:
            data, bbox, _ = self.qr_detector.detectAndDecode(image)

            if data and bbox is not None:
                # Convert bbox to our format
                points = bbox[0].astype(int)
                x1 = int(points[:, 0].min())
                y1 = int(points[:, 1].min())
                x2 = int(points[:, 0].max())
                y2 = int(points[:, 1].max())

                detection = {
                    'class': 'qr_code',
                    'confidence': 0.9,
                    'bbox': [x1, y1, x2, y2],
                    'area': (x2 - x1) * (y2 - y1),
                    'model': 'opencv',
                    'data': data
                }
                detections.append(detection)
        except Exception:
            pass

        return detections

    def _detect_pyzbar(self, image: np.ndarray) -> List[Dict]:
        """Detect QR codes using pyzbar"""
        detections = []

        try:
            # Convert to grayscale
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

            # Detect QR codes
            qr_codes = pyzbar.decode(gray)

            for qr in qr_codes:
                # Get bounding box
                x = qr.rect.left
                y = qr.rect.top
                w = qr.rect.width
                h = qr.rect.height

                detection = {
                    'class': 'qr_code',
                    'confidence': 0.95,  # pyzbar is very reliable
                    'bbox': [x, y, x + w, y + h],
                    'area': w * h,
                    'model': 'pyzbar',
                    'data': qr.data.decode('utf-8') if qr.data else ''
                }
                detections.append(detection)
        except Exception:
            pass

        return detections

    def _detect_contours(self, image: np.ndarray) -> List[Dict]:
        """
        Detect QR-like patterns using contour analysis

        QR codes have distinctive features:
        - Three position markers (squares in corners)
        - Nearly square aspect ratio
        - High contrast pattern
        """
        detections = []

        try:
            # Convert to grayscale
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

            # Apply adaptive threshold
            thresh = cv2.adaptiveThreshold(
                gray, 255,
                cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                cv2.THRESH_BINARY,
                11, 2
            )

            # Find contours
            contours, _ = cv2.findContours(
                thresh,
                cv2.RETR_TREE,
                cv2.CHAIN_APPROX_SIMPLE
            )

            # Filter contours that look like QR codes
            for contour in contours:
                area = cv2.contourArea(contour)

                # Size filtering
                if area < 500 or area > 50000:
                    continue

                # Approximate polygon
                peri = cv2.arcLength(contour, True)
                approx = cv2.approxPolyDP(contour, 0.04 * peri, True)

                # QR codes typically have 4 corners
                if len(approx) >= 4:
                    x, y, w, h = cv2.boundingRect(contour)

                    # Aspect ratio check (QR codes are nearly square)
                    aspect_ratio = float(w) / h
                    if 0.7 <= aspect_ratio <= 1.3:
                        # Check for position markers (3 squares in corners)
                        roi = thresh[y:y+h, x:x+w]
                        if self._has_position_markers(roi):
                            detection = {
                                'class': 'qr_code',
                                'confidence': 0.75,
                                'bbox': [x, y, x + w, y + h],
                                'area': w * h,
                                'model': 'contour'
                            }
                            detections.append(detection)
        except Exception:
            pass

        return detections

    def _has_position_markers(self, roi: np.ndarray) -> bool:
        """
        Check if ROI has QR code position markers

        Position markers are three squares in corners
        """
        if roi.shape[0] < 20 or roi.shape[1] < 20:
            return False

        try:
            # Find contours in ROI
            contours, hierarchy = cv2.findContours(
                roi,
                cv2.RETR_TREE,
                cv2.CHAIN_APPROX_SIMPLE
            )

            if hierarchy is None or len(contours) < 3:
                return False

            # Position markers have specific hierarchy (nested squares)
            nested_squares = 0
            for i, h in enumerate(hierarchy[0]):
                if h[2] != -1:  # Has child
                    child_idx = h[2]
                    if hierarchy[0][child_idx][2] != -1:  # Child has child
                        nested_squares += 1

            # QR code should have at least 3 position markers
            return nested_squares >= 3
        except Exception:
            return False

    def _remove_duplicates(
        self,
        detections: List[Dict],
        iou_threshold: float = 0.5
    ) -> List[Dict]:
        """Remove duplicate detections based on IoU"""
        if not detections:
            return []

        # Sort by confidence
        detections = sorted(detections, key=lambda x: x['confidence'], reverse=True)

        final = []
        while detections:
            best = detections.pop(0)
            final.append(best)

            # Remove overlapping detections
            remaining = []
            for det in detections:
                iou = self._compute_iou(best['bbox'], det['bbox'])
                if iou < iou_threshold:
                    remaining.append(det)

            detections = remaining

        return final

    @staticmethod
    def _compute_iou(box1: List[int], box2: List[int]) -> float:
        """Compute Intersection over Union"""
        x1 = max(box1[0], box2[0])
        y1 = max(box1[1], box2[1])
        x2 = min(box1[2], box2[2])
        y2 = min(box1[3], box2[3])

        intersection = max(0, x2 - x1) * max(0, y2 - y1)
        area1 = (box1[2] - box1[0]) * (box1[3] - box1[1])
        area2 = (box2[2] - box2[0]) * (box2[3] - box2[1])
        union = area1 + area2 - intersection

        return intersection / union if union > 0 else 0
