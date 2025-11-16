"""FastAPI routes for detection API"""
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from typing import List, Optional
import uuid
from datetime import datetime

from ..services.detection_service import DetectionService
from ..config import settings


router = APIRouter(prefix="/api/v1", tags=["detection"])

# Initialize service
detection_service = DetectionService()

# In-memory job storage (use Redis in production)
jobs = {}


@router.post("/detect")
async def detect_single(
    file: UploadFile = File(...),
    visualize: bool = True
):
    """
    Detect signatures, stamps, and QR codes in a single image or PDF

    Args:
        file: Uploaded image or PDF file
        visualize: Generate annotated image (default: True)

    Returns:
        Detection results with bounding boxes and metadata
    """
    # Validate file type
    allowed_extensions = {'.jpg', '.jpeg', '.png', '.pdf', '.tiff', '.bmp'}
    file_ext = '.' + file.filename.split('.')[-1].lower()

    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {allowed_extensions}"
        )

    # Check file size
    file_content = await file.read()
    file_size_mb = len(file_content) / (1024 * 1024)

    if file_size_mb > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Max size: {settings.MAX_UPLOAD_SIZE}MB"
        )

    try:
        # Process file
        result = await detection_service.detect_from_file(
            file_content,
            file.filename,
            visualize=visualize
        )

        if not result.get('success'):
            raise HTTPException(
                status_code=400,
                detail=result.get('error', 'Detection failed')
            )

        return JSONResponse(content=result)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Detection failed: {str(e)}"
        )


@router.post("/batch")
async def detect_batch(
    files: List[UploadFile] = File(...),
    background_tasks: BackgroundTasks = None
):
    """
    Process multiple files in batch

    Args:
        files: List of uploaded files

    Returns:
        Job ID for tracking batch processing
    """
    if len(files) == 0:
        raise HTTPException(
            status_code=400,
            detail="No files provided"
        )

    if len(files) > 100:
        raise HTTPException(
            status_code=400,
            detail="Too many files. Max: 100 files per batch"
        )

    # Create job
    job_id = str(uuid.uuid4())
    jobs[job_id] = {
        'status': 'processing',
        'total_files': len(files),
        'processed': 0,
        'created_at': datetime.now().isoformat(),
        'results': None
    }

    # Read files
    file_data = []
    for file in files:
        content = await file.read()
        file_data.append((content, file.filename))

    # Process in background
    async def process_batch():
        try:
            results = await detection_service.detect_batch(file_data)
            jobs[job_id]['status'] = 'completed'
            jobs[job_id]['processed'] = len(files)
            jobs[job_id]['results'] = results
            jobs[job_id]['completed_at'] = datetime.now().isoformat()
        except Exception as e:
            jobs[job_id]['status'] = 'failed'
            jobs[job_id]['error'] = str(e)

    if background_tasks:
        background_tasks.add_task(process_batch)
    else:
        await process_batch()

    return {
        'job_id': job_id,
        'status': 'processing',
        'message': 'Batch processing started. Use /batch/{job_id} to check status.'
    }


@router.get("/batch/{job_id}")
async def get_batch_status(job_id: str):
    """
    Get batch processing status

    Args:
        job_id: Job ID from /batch endpoint

    Returns:
        Job status and results
    """
    if job_id not in jobs:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return jobs[job_id]


@router.get("/health")
async def health_check():
    """
    System health check

    Returns:
        System status and model availability
    """
    try:
        system_info = detection_service.get_system_info()

        return {
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'system': system_info
        }
    except Exception as e:
        return {
            'status': 'unhealthy',
            'error': str(e),
            'timestamp': datetime.now().isoformat()
        }


@router.get("/metrics")
async def get_metrics():
    """
    Get performance metrics

    Returns:
        System and model metrics
    """
    import torch
    import psutil

    # GPU metrics
    gpu_metrics = {}
    if torch.cuda.is_available():
        gpu_metrics = {
            'gpu_available': True,
            'gpu_name': torch.cuda.get_device_name(0),
            'gpu_memory_allocated': f"{torch.cuda.memory_allocated(0) / 1024**3:.2f} GB",
            'gpu_memory_reserved': f"{torch.cuda.memory_reserved(0) / 1024**3:.2f} GB",
        }
    else:
        gpu_metrics = {'gpu_available': False}

    # CPU and RAM metrics
    cpu_percent = psutil.cpu_percent(interval=1)
    ram = psutil.virtual_memory()

    return {
        'timestamp': datetime.now().isoformat(),
        'cpu_usage_percent': cpu_percent,
        'ram_usage_percent': ram.percent,
        'ram_available_gb': f"{ram.available / 1024**3:.2f}",
        'gpu': gpu_metrics,
        'total_jobs_processed': len(jobs),
        'active_jobs': sum(1 for j in jobs.values() if j['status'] == 'processing')
    }


@router.get("/")
async def root():
    """API root endpoint"""
    return {
        'name': settings.APP_NAME,
        'version': settings.APP_VERSION,
        'description': 'Automatic detection of signatures, stamps, and QR codes in construction documents',
        'endpoints': {
            'POST /api/v1/detect': 'Detect in single file',
            'POST /api/v1/batch': 'Batch detection',
            'GET /api/v1/batch/{job_id}': 'Get batch status',
            'GET /api/v1/health': 'Health check',
            'GET /api/v1/metrics': 'Performance metrics',
            'GET /docs': 'API documentation'
        }
    }
