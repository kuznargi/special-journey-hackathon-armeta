"""Main detector manager that orchestrates all detection models"""
import cv2
import numpy as np
from typing import List, Dict, Optional
from pathlib import Path

from .yolo_detector import YOLODetector, EnsembleDetector
from .qr_detector import QRDetector
from .post_processor import DetectionPostProcessor
from ..config import settings


class DetectorManager:
    """
    Main detection system that manages all models

    This is the winning solution combining:
    - YOLOv8 ensemble (large + small models)
    - Specialized QR detector
    - Smart post-processing
    """

    def __init__(self):
        self.use_ensemble = settings.USE_ENSEMBLE
        self.confidence = settings.CONFIDENCE_THRESHOLD
        self.iou = settings.IOU_THRESHOLD

        # Initialize models
        self._init_models()

    def _init_models(self):
        """Initialize all detection models"""
        print("🚀 Initializing Armeta Digital Inspector...")

        # Signature detector (specialized model)
        print("📦 Loading Signature detector...")
        self.signature_detector = YOLODetector(
            model_size='n',
            confidence=self.confidence,
            iou=self.iou,
            detection_class='signature'
        )

        # Stamp detector (specialized model)
        print("📦 Loading Stamp detector...")
        self.stamp_detector = YOLODetector(
            model_size='n',
            confidence=self.confidence,
            iou=self.iou,
            detection_class='stamp'
        )

        # Specialized QR detector
        print("📦 Loading QR Code detector...")
        self.qr_detector = QRDetector(confidence=0.8)

        # Ensemble detector (combining signatures and stamps)
        if self.use_ensemble:
            print("🎯 Setting up multi-model ensemble...")
            self.ensemble = EnsembleDetector()
            self.ensemble.add_detector('signature_model', self.signature_detector, weight=0.5)
            self.ensemble.add_detector('stamp_model', self.stamp_detector, weight=0.5)

        print("✅ All models loaded successfully!")

    def detect(
        self,
        image: np.ndarray,
        use_ensemble: Optional[bool] = None,
        use_qr_specialist: bool = True
    ) -> Dict:
        """
        Main detection method

        Args:
            image: Input image (BGR format)
            use_ensemble: Override ensemble setting
            use_qr_specialist: Use specialized QR detector

        Returns:
            Dictionary with detections and metadata
        """
        if image is None or image.size == 0:
            return {'detections': [], 'metadata': {}}

        image_shape = image.shape[:2]
        use_ens = use_ensemble if use_ensemble is not None else self.use_ensemble

        # Run YOLO detection
        if use_ens:
            yolo_detections = self.ensemble.detect(image, use_wbf=True)
        else:
            # Run both signature and stamp detectors
            print("[DETECTOR] Running signature detection...")
            sig_detections = self.signature_detector.detect(image)
            print(f"[DETECTOR] Found {len(sig_detections)} signatures")

            print("[DETECTOR] Running stamp detection...")
            stamp_detections = self.stamp_detector.detect(image)
            print(f"[DETECTOR] Found {len(stamp_detections)} stamps")

            yolo_detections = sig_detections + stamp_detections

        # Run specialized QR detector
        qr_detections = []
        if use_qr_specialist:
            qr_detections = self.qr_detector.detect(image)

        # Combine all detections
        all_detections = yolo_detections + qr_detections

        # Post-processing
        processor = DetectionPostProcessor(image_shape)
        final_detections = processor.process(all_detections)

        # Compute statistics
        stats = self._compute_stats(final_detections, image_shape)

        return {
            'detections': final_detections,
            'metadata': {
                'image_width': image_shape[1],
                'image_height': image_shape[0],
                'total_detections': len(final_detections),
                'statistics': stats,
                'models_used': self._get_models_used(use_ens, use_qr_specialist)
            }
        }

    def detect_batch(
        self,
        images: List[np.ndarray],
        use_ensemble: Optional[bool] = None
    ) -> List[Dict]:
        """
        Batch detection for multiple images

        Args:
            images: List of images
            use_ensemble: Override ensemble setting

        Returns:
            List of detection results
        """
        results = []
        for image in images:
            result = self.detect(image, use_ensemble=use_ensemble)
            results.append(result)

        return results

    def visualize(
        self,
        image: np.ndarray,
        detections: List[Dict],
        show_confidence: bool = True,
        show_labels: bool = True
    ) -> np.ndarray:
        """
        Visualize detections on image

        Args:
            image: Input image
            detections: List of detections
            show_confidence: Show confidence scores
            show_labels: Show class labels

        Returns:
            Annotated image
        """
        annotated = image.copy()

        # Color mapping
        colors = {
            'signature': (0, 255, 0),      # Green
            'stamp': (255, 0, 0),          # Blue
            'qr_code': (0, 0, 255)         # Red
        }

        for det in detections:
            cls = det['class']
            bbox = det['bbox']
            conf = det['confidence']

            color = colors.get(cls, (255, 255, 255))

            # Draw bounding box
            x1, y1, x2, y2 = bbox
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)

            # Draw label
            if show_labels or show_confidence:
                label_parts = []
                if show_labels:
                    label_parts.append(cls)
                if show_confidence:
                    label_parts.append(f"{conf:.2f}")

                label = " ".join(label_parts)

                # Draw label background
                (label_w, label_h), _ = cv2.getTextSize(
                    label,
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    1
                )

                cv2.rectangle(
                    annotated,
                    (x1, y1 - label_h - 10),
                    (x1 + label_w, y1),
                    color,
                    -1
                )

                # Draw label text
                cv2.putText(
                    annotated,
                    label,
                    (x1, y1 - 5),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (255, 255, 255),
                    1
                )

        return annotated

    def _compute_stats(
        self,
        detections: List[Dict],
        image_shape: tuple
    ) -> Dict:
        """Compute statistics about detections"""
        stats = {
            'signatures': 0,
            'stamps': 0,
            'qr_codes': 0,
            'avg_confidence': 0.0,
            'coverage_percent': 0.0
        }

        if not detections:
            return stats

        # Count by class
        for det in detections:
            cls = det['class']
            if cls == 'signature':
                stats['signatures'] += 1
            elif cls == 'stamp':
                stats['stamps'] += 1
            elif cls == 'qr_code':
                stats['qr_codes'] += 1

        # Average confidence
        stats['avg_confidence'] = sum(d['confidence'] for d in detections) / len(detections)

        # Coverage (percentage of image covered by detections)
        total_area = sum(d['area'] for d in detections)
        image_area = image_shape[0] * image_shape[1]
        stats['coverage_percent'] = (total_area / image_area) * 100

        return stats

    def _get_models_used(
        self,
        use_ensemble: bool,
        use_qr_specialist: bool
    ) -> List[str]:
        """Get list of models used in detection"""
        models = []

        if use_ensemble:
            models.extend(['signature_yolo', 'stamp_yolo', 'ensemble_fusion'])
        else:
            models.extend(['signature_yolo', 'stamp_yolo'])

        if use_qr_specialist:
            models.extend(['opencv_qr', 'pyzbar', 'contour_qr'])

        return models

    def train_custom_model(
        self,
        signatures_yaml: str,
        stamps_yaml: str,
        output_dir: str = "./models/custom"
    ):
        """
        Train custom models on provided datasets

        Args:
            signatures_yaml: Path to signatures data.yaml
            stamps_yaml: Path to stamps data.yaml
            output_dir: Output directory for trained models
        """
        Path(output_dir).mkdir(parents=True, exist_ok=True)

        print("🎓 Training signatures model...")
        self.yolo_primary.train(
            data_yaml=signatures_yaml,
            epochs=100,
            batch_size=16,
            img_size=640,
            save_dir=f"{output_dir}/signatures"
        )

        print("🎓 Training stamps model...")
        self.yolo_primary.train(
            data_yaml=stamps_yaml,
            epochs=100,
            batch_size=16,
            img_size=640,
            save_dir=f"{output_dir}/stamps"
        )

        print("✅ Training completed!")
