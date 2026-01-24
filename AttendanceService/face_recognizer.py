"""
Face Recognition Module
Uses DeepFace Facenet512 for face recognition
"""

from deepface import DeepFace
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import cv2

class FaceRecognizer:
    def __init__(self, db):
        """
        Initialize Face Recognizer
        
        Args:
            db: AttendanceDB instance
        """
        self.db = db
        self.model_name = 'Facenet512'  # 512-dimensional embedding
        self.threshold = 0.6  # Similarity threshold for recognition
        
        print(f"✅ FaceRecognizer initialized")
        print(f"   Model: {self.model_name}")
        print(f"   Threshold: {self.threshold}")
    
    def extract_embedding(self, image):
        """
        Extract face embedding from image
        
        Args:
            image: numpy array (BGR format from OpenCV)
        
        Returns:
            embedding: numpy array (512,) or None if no face detected
        """
        try:
            # DeepFace.represent returns list of embeddings
            embedding_objs = DeepFace.represent(
                img_path=image,
                model_name=self.model_name,
                enforce_detection=True,
                detector_backend='opencv'
            )
            
            if len(embedding_objs) > 0:
                embedding = np.array(embedding_objs[0]['embedding'])
                print(f"✅ Embedding extracted: shape {embedding.shape}")
                return embedding
            
            print("❌ No face detected in image")
            return None
            
        except Exception as e:
            print(f"❌ Embedding extraction error: {e}")
            return None
    
    def register_face(self, employee_id, name, department, images, position='', email='', phone=''):
        """
        Register new employee with face images
        
        Args:
            employee_id: Employee ID
            name: Employee name
            department: Department
            images: List of face images (numpy arrays)
            position: Job position (optional)
            email: Email (optional)
            phone: Phone (optional)
        
        Returns:
            {
                'success': bool,
                'employee_id': str,
                'embeddings_count': int,
                'message': str
            }
        """
        try:
            # Check if employee already exists
            existing = self.db.get_employee(employee_id)
            if existing:
                return {
                    'success': False,
                    'message': f'Employee {employee_id} already exists'
                }
            
            # Add employee to database
            success = self.db.add_employee(
                employee_id, name, department, position, email, phone
            )
            
            if not success:
                return {
                    'success': False,
                    'message': 'Failed to add employee to database'
                }
            
            # Extract and save embeddings from all images
            embeddings_count = 0
            failed_count = 0
            
            for i, image in enumerate(images):
                print(f"Processing image {i+1}/{len(images)}...")
                embedding = self.extract_embedding(image)
                
                if embedding is not None:
                    self.db.add_embedding(employee_id, embedding)
                    embeddings_count += 1
                else:
                    failed_count += 1
            
            if embeddings_count == 0:
                # No embeddings extracted, delete employee
                self.db.delete_employee(employee_id)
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
                'message': f'Successfully registered {name}'
            }
            
        except Exception as e:
            print(f"❌ Registration error: {e}")
            return {
                'success': False,
                'message': str(e)
            }
    
    def recognize_face(self, image):
        """
        Recognize face in image
        
        Args:
            image: numpy array (BGR format)
        
        Returns:
            {
                'recognized': bool,
                'employee_id': str,
                'name': str,
                'department': str,
                'similarity': float,
                'confidence': str  # 'high', 'medium', 'low'
            }
        """
        try:
            # Extract embedding from input image
            input_embedding = self.extract_embedding(image)
            
            if input_embedding is None:
                return {
                    'recognized': False,
                    'message': 'No face detected in image'
                }
            
            # Get all registered embeddings
            registered = self.db.get_all_embeddings()
            
            if len(registered) == 0:
                return {
                    'recognized': False,
                    'message': 'No employees registered yet'
                }
            
            print(f"Comparing with {len(registered)} registered embeddings...")
            
            # Find best match using cosine similarity
            best_match = None
            best_similarity = 0
            
            for record in registered:
                similarity = cosine_similarity(
                    [input_embedding],
                    [record['embedding']]
                )[0][0]
                
                if similarity > best_similarity:
                    best_similarity = similarity
                    best_match = record
            
            print(f"Best match: {best_match['name']} (similarity: {best_similarity:.3f})")
            
            # Check threshold
            if best_similarity >= self.threshold:
                # Determine confidence level
                if best_similarity >= 0.8:
                    confidence = 'high'
                elif best_similarity >= 0.7:
                    confidence = 'medium'
                else:
                    confidence = 'low'
                
                return {
                    'recognized': True,
                    'employee_id': best_match['employee_id'],
                    'name': best_match['name'],
                    'department': best_match['department'],
                    'similarity': float(best_similarity),
                    'confidence': confidence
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
    
    def verify_face(self, image, employee_id):
        """
        Verify if image matches specific employee
        
        Args:
            image: numpy array
            employee_id: Employee ID to verify against
        
        Returns:
            {
                'verified': bool,
                'similarity': float
            }
        """
        try:
            # Extract embedding from input
            input_embedding = self.extract_embedding(image)
            if input_embedding is None:
                return {'verified': False, 'similarity': 0.0}
            
            # Get employee embeddings
            employee_embeddings = self.db.get_embeddings(employee_id)
            if len(employee_embeddings) == 0:
                return {'verified': False, 'similarity': 0.0}
            
            # Compare with all employee embeddings
            max_similarity = 0
            for emb in employee_embeddings:
                similarity = cosine_similarity([input_embedding], [emb])[0][0]
                max_similarity = max(max_similarity, similarity)
            
            verified = max_similarity >= self.threshold
            
            return {
                'verified': verified,
                'similarity': float(max_similarity)
            }
            
        except Exception as e:
            print(f"❌ Verification error: {e}")
            return {'verified': False, 'similarity': 0.0}
