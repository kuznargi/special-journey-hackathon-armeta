"""
Training script for custom YOLO models

This script fine-tunes YOLOv8 on the provided datasets:
- signatures_/ (signature detection)
- stamp_detection/ (stamp detection)
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from app.ml.detector_manager import DetectorManager
from app.config import settings
from ultralytics import YOLO


def train_custom_model(yaml_path: str, model_name: str, output_dir: str, pretrained_model: str = "yolov8x.pt"):
    """
    Train a single YOLO model.

    Args:
        yaml_path: Path to dataset YAML file.
        model_name: Name of the training run.
        output_dir: Directory where models will be saved.
        pretrained_model: YOLOv8 base model to fine-tune.
    """
    print("=" * 60)
    print(f"🎓 Training {model_name} model")
    print("=" * 60)

    if not Path(yaml_path).exists():
        print(f"❌ Dataset not found: {yaml_path}")
        return

    print(f"📁 Dataset: {yaml_path}")
    print(f"💻 Training on device: {settings.DEVICE}\n")

    model = YOLO(pretrained_model)
    model.train(
        data=str(yaml_path),
        epochs=100,
        batch=4,
        imgsz=640,
        device="cuda",
        project=f"{output_dir}/{model_name}",
        name="train_run",
        verbose=True,
        patience=50,
        workers=4,
        cache='disk',

        # Optimized hyperparameters for recall
        lr0=0.005,
        lrf=0.005,
        momentum=0.95,
        weight_decay=0.0003,
        warmup_epochs=5.0,
        warmup_momentum=0.85,
        warmup_bias_lr=0.05,

        # Loss weights - prioritize recall
        box=8.5,
        cls=0.3,
        dfl=2.0,

        # IoU settings for better localization
        iou=0.6,

        # Heavy augmentation for construction documents
        hsv_h=0.025,
        hsv_s=0.9,
        hsv_v=0.6,
        degrees=15.0,
        translate=0.15,
        scale=0.7,
        shear=5.0,
        perspective=0.0003,
        flipud=0.05,
        fliplr=0.5,

        # Advanced augmentation
        mosaic=1.0,
        mixup=0.15,
        copy_paste=0.1,
        copy_paste_mode='flip',
        auto_augment='randaugment',
        erasing=0.5,

        # Training optimizations
        close_mosaic=20,
        amp=True,
        cos_lr=True,
        overlap_mask=True
    )

    print(f"\n✅ {model_name} training complete!")
    print(f"📂 Model saved to: {output_dir}/{model_name}/train_run\n")


def train_models():
    """Train signature detection model"""
    print("=" * 60)
    print("🎓 Training Signature Detection Model")
    print("=" * 60)

    output_dir = "./models/custom"
    signatures_yaml = Path("../signatures_/data.yaml").resolve()

    # Train signatures model - YOLOv11x for better recall
    train_custom_model(
        yaml_path=str(signatures_yaml),
        model_name="signatures",
        output_dir=output_dir,
        pretrained_model="yolo11x.pt"
    )

    print("=" * 60)
    print("✅ Training complete!")
    print("=" * 60)
    print("\nTrained model: ./models/custom/signatures/train_run/weights/best.pt")


if __name__ == "__main__":
    train_models()
