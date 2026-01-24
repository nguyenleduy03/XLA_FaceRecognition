"""
Employee Service - Business logic for employee management
"""

from typing import List, Optional, Dict, Any
import numpy as np

from ..models.employee import Employee
from ..core.database import DatabaseManager
from .face_service import FaceRecognitionService

class EmployeeService:
    """Service for employee management operations"""
    
    def __init__(self, db_manager: DatabaseManager, face_service: FaceRecognitionService):
        """Initialize employee service"""
        self.db = db_manager
        self.face_service = face_service
    
    def register_employee(self, employee_data: Dict[str, Any], 
                         images: List[np.ndarray]) -> Dict[str, Any]:
        """
        Register new employee with face images
        
        Args:
            employee_data: Employee information
            images: List of face images
        
        Returns:
            Registration result
        """
        try:
            employee_id = employee_data['employee_id']
            name = employee_data['name']
            department = employee_data.get('department', '')
            position = employee_data.get('position', '')
            email = employee_data.get('email', '')
            phone = employee_data.get('phone', '')
            
            # Check if employee already exists
            existing = self.get_employee(employee_id)
            if existing:
                return {
                    'success': False,
                    'message': f'Employee {employee_id} already exists'
                }
            
            # Create employee object
            employee = Employee(employee_id, name, department, position, email, phone)
            
            # Add employee to database
            success = self._add_employee_to_db(employee)
            if not success:
                return {
                    'success': False,
                    'message': 'Failed to add employee to database'
                }
            
            # Process face images with liveness detection
            embeddings_count = 0
            failed_count = 0
            liveness_failed = 0
            
            for i, image in enumerate(images):
                print(f"Processing image {i+1}/{len(images)}...")
                
                # Validate image
                is_valid, error_msg = self.face_service.validate_image(image)
                if not is_valid:
                    print(f"❌ Image {i+1} invalid: {error_msg}")
                    failed_count += 1
                    continue
                
                # Extract embedding with liveness check
                embedding, liveness_result = self.face_service.extract_embedding_with_liveness(image)
                
                if not liveness_result['liveness_passed']:
                    print(f"❌ Image {i+1} liveness failed: {liveness_result['message']}")
                    liveness_failed += 1
                    continue
                
                if embedding is not None:
                    self._add_embedding_to_db(employee_id, embedding)
                    embeddings_count += 1
                else:
                    failed_count += 1
            
            # Check if any embeddings were extracted
            if embeddings_count == 0:
                # No embeddings extracted, delete employee
                self._delete_employee_from_db(employee_id)
                
                if liveness_failed > 0:
                    return {
                        'success': False,
                        'message': f'Registration failed: {liveness_failed} images failed liveness detection (possible fake/spoof images)'
                    }
                else:
                    return {
                        'success': False,
                        'message': 'No face detected in any image'
                    }
            
            print(f"✅ Registered {name} with {embeddings_count} embeddings")
            
            return {
                'success': True,
                'employee_id': employee_id,
                'embeddings_count': embeddings_count,
                'failed_count': failed_count,
                'liveness_failed': liveness_failed,
                'message': f'Successfully registered {name} (Live face verified)'
            }
            
        except Exception as e:
            print(f"❌ Registration error: {e}")
            return {
                'success': False,
                'message': str(e)
            }
    
    def get_employee(self, employee_id: str) -> Optional[Employee]:
        """Get employee by ID"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('SELECT * FROM employees WHERE id = ? AND status = "active"', 
                          (employee_id,))
            row = cursor.fetchone()
            
            if row:
                return Employee.from_dict(dict(row))
            return None
            
        except Exception as e:
            print(f"❌ Get employee error: {e}")
            return None
    
    def get_all_employees(self) -> List[Employee]:
        """Get all active employees"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('SELECT * FROM employees WHERE status = "active"')
            
            employees = []
            for row in cursor.fetchall():
                employee = Employee.from_dict(dict(row))
                employees.append(employee)
            
            return employees
            
        except Exception as e:
            print(f"❌ Get all employees error: {e}")
            return []
    
    def delete_employee(self, employee_id: str) -> bool:
        """Delete employee (soft delete)"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('UPDATE employees SET status = "deleted" WHERE id = ?', 
                          (employee_id,))
            self.db.conn.commit()
            return cursor.rowcount > 0
            
        except Exception as e:
            print(f"❌ Delete employee error: {e}")
            return False
    
    def count_embeddings(self, employee_id: str) -> int:
        """Count embeddings for employee"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('''
                SELECT COUNT(*) FROM face_embeddings
                WHERE employee_id = ?
            ''', (employee_id,))
            return cursor.fetchone()[0]
            
        except Exception as e:
            print(f"❌ Count embeddings error: {e}")
            return 0
    
    def _add_employee_to_db(self, employee: Employee) -> bool:
        """Add employee to database"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('''
                INSERT INTO employees (id, name, department, position, email, phone)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (employee.id, employee.name, employee.department, 
                  employee.position, employee.email, employee.phone))
            self.db.conn.commit()
            return True
            
        except Exception as e:
            print(f"❌ Add employee to DB error: {e}")
            return False
    
    def _add_embedding_to_db(self, employee_id: str, embedding: np.ndarray):
        """Add face embedding to database"""
        try:
            import pickle
            cursor = self.db.conn.cursor()
            embedding_blob = pickle.dumps(embedding)
            cursor.execute('''
                INSERT INTO face_embeddings (employee_id, embedding)
                VALUES (?, ?)
            ''', (employee_id, embedding_blob))
            self.db.conn.commit()
            
        except Exception as e:
            print(f"❌ Add embedding to DB error: {e}")
    
    def _delete_employee_from_db(self, employee_id: str):
        """Delete employee from database (hard delete)"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('DELETE FROM employees WHERE id = ?', (employee_id,))
            self.db.conn.commit()
            
        except Exception as e:
            print(f"❌ Delete employee from DB error: {e}")