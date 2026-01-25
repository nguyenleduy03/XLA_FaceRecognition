"""
Attendance Database Manager
Manages SQLite database for employee and attendance records
"""

import sqlite3
import pickle
import numpy as np
from datetime import datetime
import os

class AttendanceDB:
    def __init__(self, db_path='data/attendance.db'):
        """Initialize database connection"""
        # Create data directory if not exists
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        
        self.db_path = db_path
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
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
        
        # Face embeddings table (multiple embeddings per employee)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS face_embeddings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                employee_id VARCHAR(20),
                embedding BLOB NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
            )
        ''')
        
        # Ensemble embeddings table (multiple models per employee)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS ensemble_embeddings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                employee_id VARCHAR(20),
                model_name VARCHAR(50) NOT NULL,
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
        
        self.conn.commit()
        print("✅ Database tables created")
    
    # ==================== EMPLOYEE OPERATIONS ====================
    
    def add_employee(self, employee_id, name, department='', position='', email='', phone=''):
        """Add new employee"""
        try:
            cursor = self.conn.cursor()
            cursor.execute('''
                INSERT INTO employees (id, name, department, position, email, phone)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (employee_id, name, department, position, email, phone))
            self.conn.commit()
            return True
        except sqlite3.IntegrityError:
            print(f"❌ Employee {employee_id} already exists")
            return False
    
    def get_employee(self, employee_id):
        """Get employee by ID"""
        cursor = self.conn.cursor()
        cursor.execute('SELECT * FROM employees WHERE id = ?', (employee_id,))
        row = cursor.fetchone()
        
        if row:
            return {
                'id': row[0],
                'name': row[1],
                'department': row[2],
                'position': row[3],
                'email': row[4],
                'phone': row[5],
                'created_at': row[6],
                'status': row[7]
            }
        return None
    
    def get_all_employees(self):
        """Get all employees"""
        cursor = self.conn.cursor()
        cursor.execute('SELECT * FROM employees WHERE status = "active"')
        
        employees = []
        for row in cursor.fetchall():
            employees.append({
                'id': row[0],
                'name': row[1],
                'department': row[2],
                'position': row[3],
                'email': row[4],
                'phone': row[5],
                'created_at': row[6],
                'status': row[7]
            })
        return employees
    
    def delete_employee(self, employee_id):
        """Delete employee (soft delete)"""
        cursor = self.conn.cursor()
        cursor.execute('UPDATE employees SET status = "deleted" WHERE id = ?', (employee_id,))
        self.conn.commit()
        return cursor.rowcount > 0
    
    # ==================== EMBEDDING OPERATIONS ====================
    
    def add_embedding(self, employee_id, embedding):
        """Add face embedding for employee"""
        cursor = self.conn.cursor()
        embedding_blob = pickle.dumps(embedding)
        cursor.execute('''
            INSERT INTO face_embeddings (employee_id, embedding)
            VALUES (?, ?)
        ''', (employee_id, embedding_blob))
        self.conn.commit()
    
    def get_embeddings(self, employee_id):
        """Get all embeddings for specific employee"""
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT embedding FROM face_embeddings
            WHERE employee_id = ?
        ''', (employee_id,))
        
        embeddings = []
        for row in cursor.fetchall():
            embeddings.append(pickle.loads(row[0]))
        return embeddings
    
    def get_all_embeddings(self):
        """Get all embeddings with employee info"""
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT e.id, e.name, e.department, fe.embedding
            FROM employees e
            JOIN face_embeddings fe ON e.id = fe.employee_id
            WHERE e.status = "active"
        ''')
        
        results = []
        for row in cursor.fetchall():
            results.append({
                'employee_id': row[0],
                'name': row[1],
                'department': row[2],
                'embedding': pickle.loads(row[3])
            })
        return results
    
    def count_embeddings(self, employee_id):
        """Count embeddings for employee"""
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT COUNT(*) FROM face_embeddings
            WHERE employee_id = ?
        ''', (employee_id,))
        return cursor.fetchone()[0]
    
    # ==================== ATTENDANCE OPERATIONS ====================
    
    def log_attendance(self, employee_id, log_type, similarity):
        """Log attendance (checkin/checkout)"""
        cursor = self.conn.cursor()
        cursor.execute('''
            INSERT INTO attendance_logs (employee_id, type, similarity)
            VALUES (?, ?, ?)
        ''', (employee_id, log_type, similarity))
        self.conn.commit()
        return cursor.lastrowid
    
    def get_today_attendance(self, employee_id):
        """Get today's attendance for employee"""
        cursor = self.conn.cursor()
        today = datetime.now().strftime('%Y-%m-%d')
        cursor.execute('''
            SELECT type, timestamp, similarity
            FROM attendance_logs
            WHERE employee_id = ?
            AND DATE(timestamp) = ?
            ORDER BY timestamp DESC
        ''', (employee_id, today))
        
        logs = []
        for row in cursor.fetchall():
            logs.append({
                'type': row[0],
                'timestamp': row[1],
                'similarity': row[2]
            })
        return logs
    
    def get_attendance_history(self, employee_id=None, date=None, limit=100):
        """Get attendance history"""
        cursor = self.conn.cursor()
        
        query = '''
            SELECT a.id, a.employee_id, e.name, a.type, a.timestamp, a.similarity
            FROM attendance_logs a
            JOIN employees e ON a.employee_id = e.id
            WHERE 1=1
        '''
        params = []
        
        if employee_id:
            query += ' AND a.employee_id = ?'
            params.append(employee_id)
        
        if date:
            query += ' AND DATE(a.timestamp) = ?'
            params.append(date)
        
        query += ' ORDER BY a.timestamp DESC LIMIT ?'
        params.append(limit)
        
        cursor.execute(query, params)
        
        history = []
        for row in cursor.fetchall():
            history.append({
                'id': row[0],
                'employee_id': row[1],
                'name': row[2],
                'type': row[3],
                'timestamp': row[4],
                'similarity': row[5]
            })
        return history
    
    def get_daily_report(self, date=None):
        """Get daily attendance report"""
        if date is None:
            date = datetime.now().strftime('%Y-%m-%d')
        
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT 
                e.id,
                e.name,
                e.department,
                MIN(CASE WHEN a.type = 'checkin' THEN a.timestamp END) as checkin_time,
                MAX(CASE WHEN a.type = 'checkout' THEN a.timestamp END) as checkout_time
            FROM employees e
            LEFT JOIN attendance_logs a ON e.id = a.employee_id 
                AND DATE(a.timestamp) = ?
            WHERE e.status = 'active'
            GROUP BY e.id, e.name, e.department
        ''', (date,))
        
        report = []
        for row in cursor.fetchall():
            report.append({
                'employee_id': row[0],
                'name': row[1],
                'department': row[2],
                'checkin': row[3],
                'checkout': row[4],
                'status': 'present' if row[3] else 'absent'
            })
        return report
    
    def close(self):
        """Close database connection"""
        self.conn.close()
    
    # ==================== ENSEMBLE EMBEDDING OPERATIONS ====================
    
    def add_ensemble_embedding(self, employee_id, model_name, embedding):
        """Add ensemble embedding for specific model"""
        cursor = self.conn.cursor()
        embedding_blob = pickle.dumps(embedding)
        cursor.execute('''
            INSERT INTO ensemble_embeddings (employee_id, model_name, embedding)
            VALUES (?, ?, ?)
        ''', (employee_id, model_name, embedding_blob))
        self.conn.commit()
    
    def get_ensemble_embeddings(self, employee_id):
        """Get all ensemble embeddings for specific employee"""
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT model_name, embedding FROM ensemble_embeddings
            WHERE employee_id = ?
        ''', (employee_id,))
        
        embeddings = {}
        for row in cursor.fetchall():
            model_name = row[0]
            embedding = pickle.loads(row[1])
            
            if model_name not in embeddings:
                embeddings[model_name] = []
            embeddings[model_name].append(embedding)
        
        return embeddings
    
    def get_all_ensemble_embeddings(self):
        """Get all ensemble embeddings grouped by employee"""
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT e.id, e.name, e.department, ee.model_name, ee.embedding
            FROM employees e
            JOIN ensemble_embeddings ee ON e.id = ee.employee_id
            WHERE e.status = "active"
            ORDER BY e.id, ee.model_name
        ''')
        
        employees = {}
        for row in cursor.fetchall():
            employee_id = row[0]
            name = row[1]
            department = row[2]
            model_name = row[3]
            embedding = pickle.loads(row[4])
            
            if employee_id not in employees:
                employees[employee_id] = {
                    'employee_id': employee_id,
                    'name': name,
                    'department': department,
                    'embeddings': {}
                }
            
            if model_name not in employees[employee_id]['embeddings']:
                employees[employee_id]['embeddings'][model_name] = []
            
            employees[employee_id]['embeddings'][model_name].append(embedding)
        
        return employees
    
    def count_ensemble_embeddings(self, employee_id):
        """Count ensemble embeddings by model for employee"""
        cursor = self.conn.cursor()
        cursor.execute('''
            SELECT model_name, COUNT(*) 
            FROM ensemble_embeddings
            WHERE employee_id = ?
            GROUP BY model_name
        ''', (employee_id,))
        
        counts = {}
        for row in cursor.fetchall():
            counts[row[0]] = row[1]
        return counts
    
    def delete_ensemble_embeddings(self, employee_id):
        """Delete all ensemble embeddings for employee"""
        cursor = self.conn.cursor()
        cursor.execute('DELETE FROM ensemble_embeddings WHERE employee_id = ?', (employee_id,))
        self.conn.commit()
        return cursor.rowcount
