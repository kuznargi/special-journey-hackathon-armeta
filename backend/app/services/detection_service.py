"""Detection service - main business logic"""
import cv2
import numpy as np
from pathlib import Path
from typing import List, Dict, Optional, Union
import tempfile
from pdf2image import convert_from_path
import base64

from ..ml.detector_manager import DetectorManager
from ..config import settings


class DetectionService:
    """
    Main detection service handling:
    - Image/PDF input processing
    - Detection orchestration
    - Result formatting
    - Visualization
    """

    def __init__(self):
        self.detector_manager = DetectorManager()
        self.upload_dir = Path(settings.UPLOAD_DIR)
        self.output_dir = Path(settings.OUTPUT_DIR)

        # Create directories
        self.upload_dir.mkdir(parents=True, exist_ok=True)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    async def detect_from_file(
        self,
        file_content: bytes,
        filename: str,
        visualize: bool = True
    ) -> Dict:
        """
        Detect from uploaded file (image or PDF)

        Args:
            file_content: File content bytes
            filename: Original filename
            visualize: Generate annotated image

        Returns:
            Detection results with metadata
        """
        file_ext = Path(filename).suffix.lower()

        # Handle PDF
        if file_ext == '.pdf':
            return await self._detect_from_pdf(file_content, filename, visualize)

        # Handle image
        return await self._detect_from_image(file_content, filename, visualize)

    async def _detect_from_image(
        self,
        image_content: bytes,
        filename: str,
        visualize: bool = True
    ) -> Dict:
        """Detect from single image"""
        # Decode image
        nparr = np.frombuffer(image_content, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if image is None:
            return {
                'success': False,
                'error': 'Failed to decode image'
            }

        # Run detection
        result = self.detector_manager.detect(image)

        # Add visualization
        if visualize:
            annotated = self.detector_manager.visualize(
                image,
                result['detections'],
                show_confidence=True,
                show_labels=True
            )

            # Encode to base64
            _, buffer = cv2.imencode('.jpg', annotated)
            annotated_base64 = base64.b64encode(buffer).decode('utf-8')
            result['annotated_image'] = annotated_base64

        result['success'] = True
        result['filename'] = filename

        return result

    async def _detect_from_pdf(
        self,
        pdf_content: bytes,
        filename: str,
        visualize: bool = True
    ) -> Dict:
        """
        Detect from PDF (process all pages)

        Args:
            pdf_content: PDF file bytes
            filename: Original filename
            visualize: Generate annotated images

        Returns:
            Detection results for all pages
        """
        # Save PDF to temp file
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as tmp_file:
            tmp_file.write(pdf_content)
            tmp_path = tmp_file.name

        try:
            # Convert PDF to images with higher DPI for better quality
            print(f"[DEBUG PDF] Converting PDF to images with DPI=300")
            images = convert_from_path(tmp_path, dpi=300)
            print(f"[DEBUG PDF] Converted {len(images)} pages")

            # Process each page
            page_results = []
            for page_num, pil_image in enumerate(images, start=1):
                print(f"[DEBUG PDF] Processing page {page_num}/{len(images)}")
                # Convert PIL to OpenCV format
                image = cv2.cvtColor(np.array(pil_image), cv2.COLOR_RGB2BGR)
                print(f"[DEBUG PDF] Image shape: {image.shape}")

                # Run detection
                result = self.detector_manager.detect(image)
                print(f"[DEBUG PDF] Page {page_num} detections: {result['metadata']['total_detections']}")

                # Add visualization
                if visualize:
                    annotated = self.detector_manager.visualize(
                        image,
                        result['detections'],
                        show_confidence=True,
                        show_labels=True
                    )

                    # Encode to base64
                    _, buffer = cv2.imencode('.jpg', annotated)
                    annotated_base64 = base64.b64encode(buffer).decode('utf-8')
                    result['annotated_image'] = annotated_base64

                result['page_number'] = page_num
                page_results.append(result)

            # Aggregate statistics
            total_stats = self._aggregate_stats(page_results)

            return {
                'success': True,
                'filename': filename,
                'total_pages': len(images),
                'pages': page_results,
                'aggregated_statistics': total_stats
            }

        except Exception as e:
            return {
                'success': False,
                'error': f'Failed to process PDF: {str(e)}'
            }

        finally:
            # Cleanup temp file
            Path(tmp_path).unlink(missing_ok=True)

    async def detect_batch(
        self,
        files: List[tuple]
    ) -> Dict:
        """
        Process multiple files in batch

        Args:
            files: List of (file_content, filename) tuples

        Returns:
            Batch results
        """
        results = []

        for file_content, filename in files:
            try:
                result = await self.detect_from_file(
                    file_content,
                    filename,
                    visualize=True
                )
                results.append(result)
            except Exception as e:
                results.append({
                    'success': False,
                    'filename': filename,
                    'error': str(e)
                })

        # Aggregate statistics
        total_detections = sum(
            r.get('metadata', {}).get('total_detections', 0)
            for r in results if r.get('success')
        )

        return {
            'success': True,
            'total_files': len(files),
            'successful': sum(1 for r in results if r.get('success')),
            'failed': sum(1 for r in results if not r.get('success')),
            'total_detections': total_detections,
            'results': results
        }

    def _aggregate_stats(self, page_results: List[Dict]) -> Dict:
        """Aggregate statistics across multiple pages"""
        total_signatures = sum(
            r['metadata']['statistics']['signatures']
            for r in page_results
        )
        total_stamps = sum(
            r['metadata']['statistics']['stamps']
            for r in page_results
        )
        total_qr_codes = sum(
            r['metadata']['statistics']['qr_codes']
            for r in page_results
        )
        total_detections = sum(
            r['metadata']['total_detections']
            for r in page_results
        )

        avg_confidence = np.mean([
            r['metadata']['statistics']['avg_confidence']
            for r in page_results
            if r['metadata']['total_detections'] > 0
        ]) if total_detections > 0 else 0.0

        return {
            'total_signatures': total_signatures,
            'total_stamps': total_stamps,
            'total_qr_codes': total_qr_codes,
            'total_detections': total_detections,
            'avg_confidence': float(avg_confidence)
        }

    def get_system_info(self) -> Dict:
        """Get system and model information"""
        import torch

        return {
            'version': settings.APP_VERSION,
            'models': {
                'yolo_primary': 'YOLOv8x',
                'yolo_fast': 'YOLOv8n',
                'qr_detector': 'OpenCV + pyzbar + Contour',
                'ensemble': 'Weighted Box Fusion'
            },
            'device': settings.DEVICE,
            'gpu_available': torch.cuda.is_available(),
            'gpu_name': torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'N/A',
            'settings': {
                'confidence_threshold': settings.CONFIDENCE_THRESHOLD,
                'iou_threshold': settings.IOU_THRESHOLD,
                'use_ensemble': settings.USE_ENSEMBLE,
                'batch_size': settings.BATCH_SIZE
            }
        }
