"""
Attendance Service - Business logic for attendance management
"""

from typing import List, Optional, Dict, Any
from datetime import datetime
import numpy as np
import pickle

from ..models.employee import AttendanceLog
from ..core.database import DatabaseManager
from .face_service import FaceRecognitionService
from .employee_service import EmployeeService

class AttendanceService:
    """Service for attendance management operations"""
    
    def __init__(self, db_manager: DatabaseManager, face_service: FaceRecognitionService):
        """Initialize attendance service"""
        self.db = db_manager
        self.face_service = face_service
    
    def recognize_face(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Recognize face in image with liveness detection
        
        Args:
            image: Input image (numpy array)
        
        Returns:
            Recognition result
        """
        try:
            # Validate image
            is_valid, error_msg = self.face_service.validate_image(image)
            if not is_valid:
                return {
                    'recognized': False,
                    'message': f'Invalid image: {error_msg}'
                }
            
            # Extract embedding with liveness check
            input_embedding, liveness_result = self.face_service.extract_embedding_with_liveness(image)
            
            if not liveness_result['liveness_passed']:
                return {
                    'recognized': False,
                    'message': f'Liveness check failed: {liveness_result["message"]}',
                    'liveness_details': liveness_result['liveness_details']
                }
            
            if input_embedding is None:
                return {
                    'recognized': False,
                    'message': 'No face detected in image'
                }
            
            # Get all registered embeddings
            registered = self._get_all_embeddings()
            if len(registered) == 0:
                return {
                    'recognized': False,
                    'message': 'No employees registered yet'
                }
            
            print(f"Comparing with {len(registered)} registered embeddings...")
            
            # Find best match
            best_match, best_similarity = self.face_service.find_best_match(
                input_embedding, registered
            )
            
            if best_match:
                print(f"Best match: {best_match['name']} (similarity: {best_similarity:.3f})")
            
            # Check if match is above threshold
            if best_match and self.face_service.is_match(best_similarity):
                confidence = self.face_service.get_confidence_level(best_similarity)
                
                return {
                    'recognized': True,
                    'employee_id': str(best_match['employee_id']),
                    'name': str(best_match['name']),
                    'department': str(best_match['department']),
                    'similarity': float(best_similarity),
                    'confidence': str(confidence),
                    'liveness_verified': True,
                    'liveness_details': liveness_result['liveness_details']
                }
            
            return {
                'recognized': False,
                'message': f'No match found (best similarity: {best_similarity:.3f})'
            }
            
        except Exception as e:
            print(f"❌ Recognition error: {e}")
            return {
                'recognized': False,
                'message': str(e)
            }
    
    def checkin(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Process check-in attendance
        
        Args:
            image: Input image for face recognition
        
        Returns:
            Check-in result
        """
        try:
            # Recognize face
            recognition_result = self.recognize_face(image)
            
            if not recognition_result['recognized']:
                return {
                    'success': False,
                    'message': recognition_result.get('message', 'Face not recognized')
                }
            
            employee_id = recognition_result['employee_id']
            name = recognition_result['name']
            department = recognition_result['department']
            similarity = recognition_result['similarity']
            
            # Check if already checked in today
            today_logs = self._get_today_attendance(employee_id)
            checkin_exists = any(log['type'] == 'checkin' for log in today_logs)
            
            if checkin_exists:
                return {
                    'success': False,
                    'message': f"{name} đã chấm công vào rồi!",
                    'employee': {
                        'id': employee_id,
                        'name': name
                    }
                }
            
            # Log check-in
            log_id = self._log_attendance(employee_id, 'checkin', similarity)
            
            timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            
            return {
                'success': True,
                'employee': {
                    'id': employee_id,
                    'name': name,
                    'department': department
                },
                'timestamp': timestamp,
                'similarity': similarity,
                'log_id': log_id,
                'message': f"Chào {name}! Chấm công thành công."
            }
            
        except Exception as e:
            print(f"❌ Check-in error: {e}")
            return {
                'success': False,
                'message': str(e)
            }
    
    def checkout(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Process check-out attendance
        
        Args:
            image: Input image for face recognition
        
        Returns:
            Check-out result
        """
        try:
            # Recognize face
            recognition_result = self.recognize_face(image)
            
            if not recognition_result['recognized']:
                return {
                    'success': False,
                    'message': recognition_result.get('message', 'Face not recognized')
                }
            
            employee_id = recognition_result['employee_id']
            name = recognition_result['name']
            department = recognition_result['department']
            similarity = recognition_result['similarity']
            
            # Check attendance status today
            today_logs = self._get_today_attendance(employee_id)
            checkin_exists = any(log['type'] == 'checkin' for log in today_logs)
            checkout_exists = any(log['type'] == 'checkout' for log in today_logs)
            
            if not checkin_exists:
                return {
                    'success': False,
                    'message': f"{name} chưa chấm công vào!",
                    'employee': {
                        'id': employee_id,
                        'name': name
                    }
                }
            
            if checkout_exists:
                return {
                    'success': False,
                    'message': f"{name} đã chấm công ra rồi!",
                    'employee': {
                        'id': employee_id,
                        'name': name
                    }
                }
            
            # Log check-out
            log_id = self._log_attendance(employee_id, 'checkout', similarity)
            
            timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            
            return {
                'success': True,
                'employee': {
                    'id': employee_id,
                    'name': name,
                    'department': department
                },
                'timestamp': timestamp,
                'similarity': similarity,
                'log_id': log_id,
                'message': f"Tạm biệt {name}! Hẹn gặp lại."
            }
            
        except Exception as e:
            print(f"❌ Check-out error: {e}")
            return {
                'success': False,
                'message': str(e)
            }
    
    def get_attendance_history(self, employee_id: str = None, 
                             date: str = None, limit: int = 100) -> List[Dict[str, Any]]:
        """Get attendance history"""
        try:
            cursor = self.db.conn.cursor()
            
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
            
        except Exception as e:
            print(f"❌ Get attendance history error: {e}")
            return []
    
    def get_daily_report(self, date: str = None) -> Dict[str, Any]:
        """Get daily attendance report"""
        try:
            if date is None:
                date = datetime.now().strftime('%Y-%m-%d')
            
            cursor = self.db.conn.cursor()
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
            total = 0
            present = 0
            
            for row in cursor.fetchall():
                total += 1
                status = 'present' if row[3] else 'absent'
                if status == 'present':
                    present += 1
                
                report.append({
                    'employee_id': row[0],
                    'name': row[1],
                    'department': row[2],
                    'checkin': row[3],
                    'checkout': row[4],
                    'status': status
                })
            
            # Calculate statistics
            absent = total - present
            attendance_rate = round(present / total * 100, 2) if total > 0 else 0
            
            return {
                'date': date,
                'statistics': {
                    'total': total,
                    'present': present,
                    'absent': absent,
                    'attendance_rate': attendance_rate
                },
                'report': report
            }
            
        except Exception as e:
            print(f"❌ Get daily report error: {e}")
            return {
                'date': date or datetime.now().strftime('%Y-%m-%d'),
                'statistics': {'total': 0, 'present': 0, 'absent': 0, 'attendance_rate': 0},
                'report': []
            }
    
    def _get_all_embeddings(self) -> List[Dict[str, Any]]:
        """Get all embeddings with employee info"""
        try:
            cursor = self.db.conn.cursor()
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
            
        except Exception as e:
            print(f"❌ Get all embeddings error: {e}")
            return []
    
    def _get_today_attendance(self, employee_id: str) -> List[Dict[str, Any]]:
        """Get today's attendance for employee"""
        try:
            cursor = self.db.conn.cursor()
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
            
        except Exception as e:
            print(f"❌ Get today attendance error: {e}")
            return []
    
    def _log_attendance(self, employee_id: str, log_type: str, similarity: float) -> int:
        """Log attendance to database"""
        try:
            cursor = self.db.conn.cursor()
            cursor.execute('''
                INSERT INTO attendance_logs (employee_id, type, similarity)
                VALUES (?, ?, ?)
            ''', (employee_id, log_type, similarity))
            self.db.conn.commit()
            return cursor.lastrowid
            
        except Exception as e:
            print(f"❌ Log attendance error: {e}")
            return 0