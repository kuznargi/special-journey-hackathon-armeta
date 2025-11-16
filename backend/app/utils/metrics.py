"""Metrics and benchmarking utilities"""
import time
import numpy as np
from typing import List, Dict, Any
from pathlib import Path
import json
import matplotlib.pyplot as plt
import seaborn as sns


class MetricsCollector:
    """Collect and analyze detection metrics"""

    def __init__(self):
        self.detections_log = []
        self.inference_times = []
        self.file_sizes = []

    def log_detection(
        self,
        filename: str,
        detections: List[Dict],
        inference_time: float,
        file_size: int
    ):
        """Log a detection result"""
        self.detections_log.append({
            'filename': filename,
            'num_detections': len(detections),
            'detections': detections,
            'inference_time': inference_time,
            'file_size_mb': file_size / (1024 * 1024)
        })
        self.inference_times.append(inference_time)
        self.file_sizes.append(file_size / (1024 * 1024))

    def compute_statistics(self) -> Dict[str, Any]:
        """Compute comprehensive statistics"""
        if not self.detections_log:
            return {}

        # Inference time statistics
        inference_stats = {
            'mean': float(np.mean(self.inference_times)),
            'median': float(np.median(self.inference_times)),
            'std': float(np.std(self.inference_times)),
            'min': float(np.min(self.inference_times)),
            'max': float(np.max(self.inference_times)),
            'p50': float(np.percentile(self.inference_times, 50)),
            'p95': float(np.percentile(self.inference_times, 95)),
            'p99': float(np.percentile(self.inference_times, 99)),
        }

        # Detection statistics by class
        all_detections = []
        for log in self.detections_log:
            all_detections.extend(log['detections'])

        class_counts = {'signature': 0, 'stamp': 0, 'qr_code': 0}
        confidence_by_class = {'signature': [], 'stamp': [], 'qr_code': []}

        for det in all_detections:
            cls = det['class']
            if cls in class_counts:
                class_counts[cls] += 1
                confidence_by_class[cls].append(det['confidence'])

        class_stats = {}
        for cls in ['signature', 'stamp', 'qr_code']:
            if confidence_by_class[cls]:
                class_stats[cls] = {
                    'count': class_counts[cls],
                    'avg_confidence': float(np.mean(confidence_by_class[cls])),
                    'min_confidence': float(np.min(confidence_by_class[cls])),
                    'max_confidence': float(np.max(confidence_by_class[cls])),
                }
            else:
                class_stats[cls] = {
                    'count': 0,
                    'avg_confidence': 0.0,
                    'min_confidence': 0.0,
                    'max_confidence': 0.0,
                }

        # Throughput
        total_time = sum(self.inference_times)
        throughput = len(self.detections_log) / total_time if total_time > 0 else 0

        return {
            'total_files_processed': len(self.detections_log),
            'total_detections': len(all_detections),
            'inference_time': inference_stats,
            'throughput_files_per_sec': throughput,
            'class_statistics': class_stats,
            'file_sizes': {
                'mean_mb': float(np.mean(self.file_sizes)),
                'total_mb': float(np.sum(self.file_sizes))
            }
        }

    def save_report(self, output_path: str):
        """Save metrics report to JSON"""
        stats = self.compute_statistics()

        with open(output_path, 'w') as f:
            json.dump(stats, f, indent=2)

        print(f"✅ Metrics report saved to {output_path}")

    def plot_metrics(self, output_dir: str):
        """Generate visualization plots"""
        output_dir = Path(output_dir)
        output_dir.mkdir(parents=True, exist_ok=True)

        # Set style
        sns.set_style("whitegrid")

        # 1. Inference time distribution
        plt.figure(figsize=(10, 6))
        plt.hist(self.inference_times, bins=30, edgecolor='black', alpha=0.7)
        plt.xlabel('Inference Time (seconds)')
        plt.ylabel('Frequency')
        plt.title('Inference Time Distribution')
        plt.axvline(np.mean(self.inference_times), color='r', linestyle='--', label=f'Mean: {np.mean(self.inference_times):.2f}s')
        plt.axvline(np.median(self.inference_times), color='g', linestyle='--', label=f'Median: {np.median(self.inference_times):.2f}s')
        plt.legend()
        plt.tight_layout()
        plt.savefig(output_dir / 'inference_time_distribution.png', dpi=300)
        plt.close()

        # 2. Detections per file
        detections_per_file = [len(log['detections']) for log in self.detections_log]
        plt.figure(figsize=(10, 6))
        plt.bar(range(len(detections_per_file)), detections_per_file, alpha=0.7)
        plt.xlabel('File Index')
        plt.ylabel('Number of Detections')
        plt.title('Detections per File')
        plt.axhline(np.mean(detections_per_file), color='r', linestyle='--', label=f'Mean: {np.mean(detections_per_file):.1f}')
        plt.legend()
        plt.tight_layout()
        plt.savefig(output_dir / 'detections_per_file.png', dpi=300)
        plt.close()

        # 3. Class distribution
        all_detections = []
        for log in self.detections_log:
            all_detections.extend(log['detections'])

        class_counts = {'signature': 0, 'stamp': 0, 'qr_code': 0}
        for det in all_detections:
            cls = det['class']
            if cls in class_counts:
                class_counts[cls] += 1

        plt.figure(figsize=(8, 6))
        plt.bar(class_counts.keys(), class_counts.values(), alpha=0.7, color=['green', 'blue', 'red'])
        plt.xlabel('Class')
        plt.ylabel('Count')
        plt.title('Detection Class Distribution')
        plt.tight_layout()
        plt.savefig(output_dir / 'class_distribution.png', dpi=300)
        plt.close()

        # 4. Confidence distribution by class
        confidence_by_class = {'signature': [], 'stamp': [], 'qr_code': []}
        for det in all_detections:
            cls = det['class']
            if cls in confidence_by_class:
                confidence_by_class[cls].append(det['confidence'])

        plt.figure(figsize=(10, 6))
        for i, (cls, confidences) in enumerate(confidence_by_class.items()):
            if confidences:
                plt.hist(confidences, bins=20, alpha=0.5, label=cls, edgecolor='black')

        plt.xlabel('Confidence Score')
        plt.ylabel('Frequency')
        plt.title('Confidence Distribution by Class')
        plt.legend()
        plt.tight_layout()
        plt.savefig(output_dir / 'confidence_distribution.png', dpi=300)
        plt.close()

        print(f"✅ Plots saved to {output_dir}")


class PerformanceTimer:
    """Context manager for timing operations"""

    def __init__(self, name: str = "Operation"):
        self.name = name
        self.start_time = None
        self.elapsed = None

    def __enter__(self):
        self.start_time = time.time()
        return self

    def __exit__(self, *args):
        self.elapsed = time.time() - self.start_time
        print(f"⏱️  {self.name}: {self.elapsed:.3f}s")


def compute_iou_metrics(
    pred_boxes: List[List[int]],
    gt_boxes: List[List[int]],
    iou_threshold: float = 0.5
) -> Dict[str, float]:
    """
    Compute IoU-based metrics (precision, recall, F1)

    Args:
        pred_boxes: Predicted bounding boxes [[x1, y1, x2, y2], ...]
        gt_boxes: Ground truth bounding boxes [[x1, y1, x2, y2], ...]
        iou_threshold: IoU threshold for considering a match

    Returns:
        Dictionary with precision, recall, F1 score
    """
    if not pred_boxes or not gt_boxes:
        return {'precision': 0.0, 'recall': 0.0, 'f1': 0.0}

    # Compute IoU matrix
    iou_matrix = np.zeros((len(pred_boxes), len(gt_boxes)))

    for i, pred in enumerate(pred_boxes):
        for j, gt in enumerate(gt_boxes):
            iou_matrix[i, j] = compute_iou(pred, gt)

    # Match predictions to ground truth
    matched_gt = set()
    true_positives = 0

    for i in range(len(pred_boxes)):
        max_iou = np.max(iou_matrix[i])
        max_j = np.argmax(iou_matrix[i])

        if max_iou >= iou_threshold and max_j not in matched_gt:
            true_positives += 1
            matched_gt.add(max_j)

    false_positives = len(pred_boxes) - true_positives
    false_negatives = len(gt_boxes) - true_positives

    precision = true_positives / (true_positives + false_positives) if (true_positives + false_positives) > 0 else 0
    recall = true_positives / (true_positives + false_negatives) if (true_positives + false_negatives) > 0 else 0
    f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

    return {
        'precision': precision,
        'recall': recall,
        'f1': f1,
        'true_positives': true_positives,
        'false_positives': false_positives,
        'false_negatives': false_negatives
    }


def compute_iou(box1: List[int], box2: List[int]) -> float:
    """Compute IoU between two boxes"""
    x1 = max(box1[0], box2[0])
    y1 = max(box1[1], box2[1])
    x2 = min(box1[2], box2[2])
    y2 = min(box1[3], box2[3])

    intersection = max(0, x2 - x1) * max(0, y2 - y1)
    area1 = (box1[2] - box1[0]) * (box1[3] - box1[1])
    area2 = (box2[2] - box2[0]) * (box2[3] - box2[1])
    union = area1 + area2 - intersection

    return intersection / union if union > 0 else 0
