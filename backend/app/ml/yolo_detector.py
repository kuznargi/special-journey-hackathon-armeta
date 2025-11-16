"""YOLO-based detection system with ensemble support"""
import torch
import numpy as np
from ultralytics import YOLO
from typing import List, Dict, Tuple, Optional
from pathlib import Path
import cv2
from ..config import settings


class YOLODetector:
    """Primary YOLO detector with ensemble capabilities"""

    def __init__(
        self,
        model_path: Optional[str] = None,
        model_size: str = "x",
        confidence: float = 0.3,
        iou: float = 0.45,
        detection_class: Optional[str] = None  # 'signature', 'stamp', or None for all
    ):
        self.model_size = model_size
        self.confidence = confidence
        self.iou = iou
        self.device = settings.DEVICE
        self.detection_class = detection_class

        # Load model
        if model_path and Path(model_path).exists():
            self.model = YOLO(model_path)
            print(f"[YOLO] Loaded custom model: {model_path}")
        else:
            # Try to load trained models
            trained_model = None

            if detection_class == "signature":
                sig_path = Path("models/custom/signatures/train3/weights/best.pt")
                if sig_path.exists():
                    trained_model = sig_path
            elif detection_class == "stamp":
                stamp_path = Path("models/custom/stamps/train_run/weights/best.pt")
                if stamp_path.exists():
                    trained_model = stamp_path

            if trained_model:
                self.model = YOLO(str(trained_model))
                print(f"[YOLO] Loaded trained model: {trained_model}")
            else:
                # Fallback to pretrained (NOT RECOMMENDED for production)
                self.model = YOLO(f'yolov8{model_size}.pt')
                print(f"[YOLO WARNING] Using pretrained model yolov8{model_size}.pt - NOT trained on signatures/stamps!")

        self.model.to(self.device)

        # Get class names from model
        self.model_class_names = self.model.names
        print(f"[YOLO] Model class names: {self.model_class_names}")

    def detect(
        self,
        image: np.ndarray,
        conf_threshold: Optional[float] = None,
        iou_threshold: Optional[float] = None
    ) -> List[Dict]:
        """
        Detect objects in image

        Args:
            image: Input image (BGR format)
            conf_threshold: Confidence threshold override
            iou_threshold: IOU threshold override

        Returns:
            List of detections with format:
            {
                'class': 'signature',
                'confidence': 0.95,
                'bbox': [x1, y1, x2, y2],
                'area': 12345
            }
        """
        conf = conf_threshold or self.confidence
        iou = iou_threshold or self.iou

        print(f"[DEBUG YOLO] Running inference with conf={conf}, iou={iou}, model=yolov8{self.model_size}")
        print(f"[DEBUG YOLO] Image shape: {image.shape}, device: {self.device}")

        # Run inference
        results = self.model.predict(
            image,
            conf=conf,
            iou=iou,
            device=self.device,
            verbose=False
        )

        detections = []
        if len(results) > 0:
            result = results[0]
            boxes = result.boxes
            print(f"[DEBUG YOLO] Found {len(boxes)} boxes")

            for box in boxes:
                x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                conf_score = float(box.conf[0])
                cls_id = int(box.cls[0])

                # Get class name from model
                class_name = self.model_class_names.get(cls_id, f'class_{cls_id}')

                # Override with detection_class if specified (for specialized models)
                if self.detection_class and class_name not in ['signature', 'stamp', 'qr_code']:
                    # This is a specialized model trained on only one class
                    class_name = self.detection_class

                print(f"[DEBUG YOLO] Box: cls_id={cls_id}, class={class_name}, conf={conf_score:.3f}, bbox=[{int(x1)},{int(y1)},{int(x2)},{int(y2)}]")

                detection = {
                    'class': class_name,
                    'confidence': conf_score,
                    'bbox': [int(x1), int(y1), int(x2), int(y2)],
                    'area': int((x2 - x1) * (y2 - y1)),
                    'model': f'yolov8{self.model_size}_{self.detection_class or "general"}'
                }
                detections.append(detection)
        else:
            print("[DEBUG YOLO] No results returned from model")

        print(f"[DEBUG YOLO] Total detections: {len(detections)}")
        return detections

    def train(
        self,
        data_yaml: str,
        epochs: int = 100,
        batch_size: int = 16,
        img_size: int = 640,
        save_dir: str = "./runs/train"
    ):
        """
        Fine-tune YOLO model

        Args:
            data_yaml: Path to data.yaml configuration
            epochs: Number of training epochs
            batch_size: Batch size
            img_size: Image size
            save_dir: Directory to save results
        """
        results = self.model.train(
            data=data_yaml,
            epochs=epochs,
            batch=batch_size,
            imgsz=img_size,
            device=self.device,
            project=save_dir,
            patience=10,  # Early stopping
            save=True,
            plots=True,
            augment=True,
            # Augmentation params
            hsv_h=0.015,
            hsv_s=0.7,
            hsv_v=0.4,
            degrees=10.0,
            translate=0.1,
            scale=0.5,
            perspective=0.001,
            flipud=0.0,
            fliplr=0.5,
            mosaic=1.0,
            mixup=0.1
        )
        return results


class EnsembleDetector:
    """Ensemble of multiple detectors with weighted fusion"""

    def __init__(self):
        self.detectors = {}
        self.weights = {}

    def add_detector(
        self,
        name: str,
        detector: YOLODetector,
        weight: float = 1.0
    ):
        """Add a detector to the ensemble"""
        self.detectors[name] = detector
        self.weights[name] = weight

    def detect(
        self,
        image: np.ndarray,
        use_wbf: bool = True
    ) -> List[Dict]:
        """
        Run ensemble detection

        Args:
            image: Input image
            use_wbf: Use Weighted Box Fusion

        Returns:
            Fused detections
        """
        all_detections = []

        # Collect detections from all models
        for name, detector in self.detectors.items():
            detections = detector.detect(image)
            weight = self.weights[name]

            # Add weight to confidence
            for det in detections:
                det['confidence'] = det['confidence'] * weight
                det['model'] = name

            all_detections.extend(detections)

        if not all_detections:
            return []

        # Apply Weighted Box Fusion or NMS
        if use_wbf:
            fused = self._weighted_box_fusion(all_detections, image.shape[:2])
        else:
            fused = self._non_maximum_suppression(all_detections)

        return fused

    def _weighted_box_fusion(
        self,
        detections: List[Dict],
        image_shape: Tuple[int, int],
        iou_threshold: float = 0.5
    ) -> List[Dict]:
        """
        Weighted Box Fusion algorithm

        Groups overlapping boxes from different models and fuses them
        """
        if not detections:
            return []

        height, width = image_shape
        fused_detections = []

        # Group by class
        class_groups = {}
        for det in detections:
            cls = det['class']
            if cls not in class_groups:
                class_groups[cls] = []
            class_groups[cls].append(det)

        # Fuse each class separately
        for cls, dets in class_groups.items():
            # Sort by confidence
            dets = sorted(dets, key=lambda x: x['confidence'], reverse=True)

            while dets:
                # Take highest confidence box
                best = dets.pop(0)
                best_box = best['bbox']

                # Find all overlapping boxes
                overlapping = [best]
                remaining = []

                for det in dets:
                    iou = self._compute_iou(best_box, det['bbox'])
                    if iou > iou_threshold:
                        overlapping.append(det)
                    else:
                        remaining.append(det)

                # Fuse overlapping boxes
                if len(overlapping) > 1:
                    fused = self._fuse_boxes(overlapping)
                else:
                    fused = best

                fused_detections.append(fused)
                dets = remaining

        return fused_detections

    def _fuse_boxes(self, boxes: List[Dict]) -> Dict:
        """Fuse multiple overlapping boxes into one"""
        total_weight = sum(b['confidence'] for b in boxes)

        # Weighted average of coordinates
        x1 = sum(b['bbox'][0] * b['confidence'] for b in boxes) / total_weight
        y1 = sum(b['bbox'][1] * b['confidence'] for b in boxes) / total_weight
        x2 = sum(b['bbox'][2] * b['confidence'] for b in boxes) / total_weight
        y2 = sum(b['bbox'][3] * b['confidence'] for b in boxes) / total_weight

        fused = {
            'class': boxes[0]['class'],
            'confidence': total_weight / len(boxes),  # Average weighted confidence
            'bbox': [int(x1), int(y1), int(x2), int(y2)],
            'area': int((x2 - x1) * (y2 - y1)),
            'model': 'ensemble',
            'num_models': len(set(b['model'] for b in boxes))
        }

        return fused

    def _non_maximum_suppression(
        self,
        detections: List[Dict],
        iou_threshold: float = 0.45
    ) -> List[Dict]:
        """Standard NMS algorithm"""
        if not detections:
            return []

        # Group by class
        class_groups = {}
        for det in detections:
            cls = det['class']
            if cls not in class_groups:
                class_groups[cls] = []
            class_groups[cls].append(det)

        final_detections = []

        for cls, dets in class_groups.items():
            # Sort by confidence
            dets = sorted(dets, key=lambda x: x['confidence'], reverse=True)

            while dets:
                best = dets.pop(0)
                final_detections.append(best)

                # Remove overlapping boxes
                dets = [
                    det for det in dets
                    if self._compute_iou(best['bbox'], det['bbox']) < iou_threshold
                ]

        return final_detections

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
