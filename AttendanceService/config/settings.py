"""
Configuration Settings for Attendance Service
"""

import os
from pathlib import Path

# Base directory
BASE_DIR = Path(__file__).parent.parent

# Database settings
DATABASE = {
    'path': BASE_DIR / 'data' / 'attendance.db',
    'backup_path': BASE_DIR / 'data' / 'backups',
    'auto_backup': True
}

# Face recognition settings
FACE_RECOGNITION = {
    'model_name': 'Facenet512',
    'threshold': 0.5,  # Hạ từ 0.6 xuống 0.5
    'detector_backend': 'opencv',
    'enforce_detection': False  # Thay đổi từ True thành False
}

# API settings
API = {
    'host': '0.0.0.0',
    'port': 5003,
    'debug': True
}

# File upload settings
UPLOAD = {
    'max_file_size': 10 * 1024 * 1024,  # 10MB
    'allowed_extensions': ['jpg', 'jpeg', 'png'],
    'upload_folder': BASE_DIR / 'data' / 'uploads'
}

# Logging settings
LOGGING = {
    'level': 'INFO',
    'format': '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    'file': BASE_DIR / 'logs' / 'attendance.log'
}