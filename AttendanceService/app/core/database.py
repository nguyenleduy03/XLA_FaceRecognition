"""
Database Manager - Core database operations
"""

import sqlite3
import pickle
import numpy as np
from datetime import datetime
from pathlib import Path
from typing import List, Optional, Dict, Any
import os

from ..models.employee import Employee, AttendanceLog
from config.settings import DATABASE

class DatabaseManager:
    """Database manager for SQLite operations"""
    
    def __init__(self, db_path: str = None):
        """Initialize database connection"""
        if db_path is None:
            db_path = DATABASE['path']
        
        # Create data directory if not exists
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        
        self.db_path = db_path
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row  # Enable dict-like access
        self.create_tables()
        print(f"✅ Database initialized: {db_path}")
    
    def create_tables(self):
        """Create database tables if not exist"""
        cursor = self.conn.cursor()
        
        # Employees table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS employees (
                id VARCHAR(20) PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                department VARCHAR(50),
                position VARCHAR(50),
                email VARCHAR(100),
                phone VARCHAR(20),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                status VARCHAR(20) DEFAULT 'active'
            )
        ''')
        
        # Face embeddings table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS face_embeddings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                employee_id VARCHAR(20),
                embedding BLOB NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
            )
        ''')
        
        # Attendance logs table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS attendance_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                employee_id VARCHAR(20),
                type VARCHAR(10) NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                similarity FLOAT,
                status VARCHAR(20) DEFAULT 'success',
                FOREIGN KEY (employee_id) REFERENCES employees(id)
            )
        ''')
        
        # Create indexes for better performance
        cursor.execute('''
            CREATE INDEX IF NOT EXISTS idx_employee_id 
            ON face_embeddings(employee_id)
        ''')
        
        cursor.execute('''
            CREATE INDEX IF NOT EXISTS idx_attendance_date 
            ON attendance_logs(DATE(timestamp))
        ''')
        
        cursor.execute('''
            CREATE INDEX IF NOT EXISTS idx_attendance_employee 
            ON attendance_logs(employee_id)
        ''')
        
        self.conn.commit()
        print("✅ Database tables created with indexes")
    
    def close(self):
        """Close database connection"""
        if self.conn:
            self.conn.close()
    
    def __enter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.close()