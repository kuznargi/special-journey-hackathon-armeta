"""Application configuration"""
from pydantic_settings import BaseSettings
from typing import List
import torch


class Settings(BaseSettings):
    # Application
    APP_NAME: str = "Armeta Digital Inspector"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    @property
    def allowed_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",")]

    # Model Configuration
    MODEL_PATH: str = "./models"
    YOLO_MODEL_SIZE: str = "n"  # n, s, m, l, x (using nano for faster testing)
    CONFIDENCE_THRESHOLD: float = 0.1  # Lowered for testing
    IOU_THRESHOLD: float = 0.45
    USE_ENSEMBLE: bool = False  # Disabled for faster testing

    # Processing
    MAX_UPLOAD_SIZE: int = 50  # MB
    BATCH_SIZE: int = 8
    NUM_WORKERS: int = 4
    IMAGE_SIZE: int = 640

    # Redis
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_DB: int = 0

    # GPU
    USE_GPU: bool = True
    DEVICE: str = "cuda" if torch.cuda.is_available() else "cpu"

    # Logging
    LOG_LEVEL: str = "INFO"

    # File paths
    UPLOAD_DIR: str = "./uploads"
    OUTPUT_DIR: str = "./outputs"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
