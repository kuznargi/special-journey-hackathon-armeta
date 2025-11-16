"""Benchmarking script for testing detection performance"""
import argparse
import asyncio
from pathlib import Path
import sys
import time
import os
import contextlib
import io

from app.services.detection_service import DetectionService
from app.utils.metrics import MetricsCollector, PerformanceTimer


async def benchmark_single_file(
    service: DetectionService,
    file_path: Path,
    metrics: MetricsCollector
):
    """Benchmark single file detection"""
    print(f"Processing: {file_path.name}")

    # Read file
    with open(file_path, 'rb') as f:
        content = f.read()

    file_size = len(content)

    # Подавляем stderr временно, чтобы скрыть предупреждения ZBar
    with contextlib.redirect_stderr(io.StringIO()):
        start = time.time()
        result = await service.detect_from_file(
            content,
            file_path.name,
            visualize=False  # Skip visualization for speed
        )
        inference_time = time.time() - start

    # Log metrics
    if result.get('success'):
        detections = result.get('detections', [])
        metrics.log_detection(
            filename=file_path.name,
            detections=detections,
            inference_time=inference_time,
            file_size=file_size
        )
        print(f"  ✅ Found {len(detections)} detections in {inference_time:.2f}s")
    else:
        print(f"  ❌ Failed: {result.get('error')}")


async def benchmark_directory(
    data_dir: str,
    output_dir: str = "./benchmark_results",
    file_limit: int = None
):
    """
    Benchmark detection on directory of files

    Args:
        data_dir: Directory containing test files
        output_dir: Output directory for results
        file_limit: Maximum number of files to process
    """
    print("=" * 60)
    print("🏆 Armeta Digital Inspector - Benchmark")
    print("=" * 60)

    # Initialize service
    print("\n📦 Initializing detection service...")
    service = DetectionService()

    # Find files
    data_path = Path(data_dir)
    files = list(data_path.glob("*.pdf")) + \
            list(data_path.glob("*.jpg")) + \
            list(data_path.glob("*.png"))

    if file_limit:
        files = files[:file_limit]

    print(f"\n📁 Found {len(files)} files to process")

    if not files:
        print("❌ No files found!")
        return

    # Initialize metrics
    metrics = MetricsCollector()

    # Process files
    print("\n🚀 Starting benchmark...\n")

    with PerformanceTimer("Total Processing Time"):
        for file_path in files:
            try:
                await benchmark_single_file(service, file_path, metrics)
            except Exception as e:
                print(f"  ❌ Error processing {file_path.name}: {e}")

    # Compute statistics
    print("\n" + "=" * 60)
    print("📊 Benchmark Results")
    print("=" * 60)

    stats = metrics.compute_statistics()

    if 'total_files_processed' not in stats or stats['total_files_processed'] == 0:
        print("\n❌ No files were successfully processed.")
        return

    # Print summary
    print(f"\n📁 Files Processed: {stats['total_files_processed']}")
    print(f"🎯 Total Detections: {stats['total_detections']}")

    print("\n⏱️  Inference Time Statistics:")
    for key, value in stats['inference_time'].items():
        print(f"  {key:8s}: {value:.3f}s")

    print(f"\n🚀 Throughput: {stats['throughput_files_per_sec']:.2f} files/sec")

    print("\n📊 Detection Statistics by Class:")
    for cls, cls_stats in stats['class_statistics'].items():
        print(f"  {cls:10s}: {cls_stats['count']:4d} detections "
              f"(avg conf: {cls_stats['avg_confidence']:.3f})")

    # Save results
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    # Save JSON report
    report_path = output_path / 'benchmark_report.json'
    metrics.save_report(str(report_path))

    # Generate plots
    print("\n📈 Generating visualization plots...")
    metrics.plot_metrics(str(output_path))

    print("\n" + "=" * 60)
    print("✅ Benchmark Complete!")
    print(f"📂 Results saved to: {output_path}")
    print("=" * 60)


def main():
    """Main entry point"""
    parser = argparse.ArgumentParser(
        description="Benchmark Armeta Digital Inspector"
    )
    parser.add_argument(
        '--data',
        type=str,
        required=True,
        help='Directory containing test files'
    )
    parser.add_argument(
        '--output',
        type=str,
        default='./benchmark_results',
        help='Output directory for results'
    )
    parser.add_argument(
        '--limit',
        type=int,
        default=None,
        help='Maximum number of files to process'
    )

    args = parser.parse_args()

    # Run benchmark
    asyncio.run(benchmark_directory(
        data_dir=args.data,
        output_dir=args.output,
        file_limit=args.limit
    ))


if __name__ == "__main__":
    main()
