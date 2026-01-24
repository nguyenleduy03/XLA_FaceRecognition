"""
Face Recognition Service with Anti-Spoofing
"""

from deepface import DeepFace
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import cv2
from typing import List, Optional, Dict, Any, Tuple

from config.settings import FACE_RECOGNITION
from app.services.anti_spoof_service import AntiSpoofService

class FaceRecognitionService:
    """Face recognition service using DeepFace with anti-spoofing"""
    
    def __init__(self):
        """Initialize face recognition service"""
        self.model_name = FACE_RECOGNITION['model_name']
        self.threshold = FACE_RECOGNITION['threshold']
        self.detector_backend = FACE_RECOGNITION['detector_backend']
        self.enforce_detection = FACE_RECOGNITION['enforce_detection']
        
        # Initialize anti-spoofing service
        self.anti_spoof = AntiSpoofService()
        
        print(f"✅ FaceRecognitionService initialized")
        print(f"   Model: {self.model_name}")
        print(f"   Threshold: {self.threshold}")
        print(f"   Detector: {self.detector_backend}")
        print(f"   Anti-spoofing: Enabled")
    
    def extract_embedding_with_liveness(self, image: np.ndarray) -> Tuple[Optional[np.ndarray], Dict[str, Any]]:
        """
        Extract face embedding with liveness detection
        
        Args:
            image: numpy array (BGR format from OpenCV)
        
        Returns:
            Tuple of (embedding, liveness_result)
        """
        try:
            print(f"🔍 Processing image with liveness check: {image.shape}")
            
            # Step 1: Anti-spoofing check
            is_live, liveness_details = self.anti_spoof.is_live_face(image)
            
            if not is_live:
                print(f"❌ Liveness check failed: {liveness_details}")
                return None, {
                    'liveness_passed': False,
                    'liveness_details': liveness_details,
                    'message': f"Liveness check failed: {liveness_details['label']}"
                }
            
            print(f"✅ Liveness check passed: {liveness_details}")
            
            # Step 2: Extract embedding (existing logic)
            embedding = self.extract_embedding(image)
            
            return embedding, {
                'liveness_passed': True,
                'liveness_details': liveness_details,
                'message': 'Live face detected'
            }
            
        except Exception as e:
            print(f"❌ Embedding extraction with liveness error: {e}")
            return None, {
                'liveness_passed': False,
                'liveness_details': {'error': str(e)},
                'message': f'Processing error: {e}'
            }

    def extract_embedding(self, image: np.ndarray) -> Optional[np.ndarray]:
        """
        Extract face embedding from image
        
        Args:
            image: numpy array (BGR format from OpenCV)
        
        Returns:
            embedding: numpy array (512,) or None if no face detected
        """
        try:
            print(f"🔍 Processing image shape: {image.shape}")
            
            # Simple approach - pass numpy array directly
            embedding_objs = DeepFace.represent(
                img_path=image,
                model_name=self.model_name,
                enforce_detection=False,
                detector_backend=self.detector_backend
            )
            
            print(f"🔍 DeepFace result type: {type(embedding_objs)}")
            print(f"🔍 DeepFace result length: {len(embedding_objs) if isinstance(embedding_objs, list) else 'Not a list'}")
            
            if isinstance(embedding_objs, list) and len(embedding_objs) > 0:
                # Check if it's a list of numbers (direct embedding vector)
                if len(embedding_objs) > 100 and all(isinstance(x, (int, float)) for x in embedding_objs[:10]):
                    # This is the actual embedding vector (512 floats)!
                    embedding = np.array(embedding_objs)
                    print(f"✅ Direct embedding vector extracted: shape {embedding.shape}")
                    return embedding
                
                # Otherwise, it's a list of dictionaries (old format)
                embedding_data = embedding_objs[0]
                print(f"🔍 Embedding data type: {type(embedding_data)}")
                
                if isinstance(embedding_data, dict) and 'embedding' in embedding_data:
                    embedding = np.array(embedding_data['embedding'])
                    print(f"✅ Dict embedding extracted: shape {embedding.shape}")
                    return embedding
                elif isinstance(embedding_data, (list, np.ndarray)):
                    embedding = np.array(embedding_data)
                    print(f"✅ Array embedding extracted: shape {embedding.shape}")
                    return embedding
                else:
                    print(f"❌ Unexpected embedding format: {type(embedding_data)}")
                    print(f"🔍 First few elements: {embedding_objs[:5] if len(embedding_objs) > 5 else embedding_objs}")
                    return None
            
            print("❌ No face detected in image")
            return None
            
        except Exception as e:
            print(f"❌ Embedding extraction error: {e}")
            # Try with different detector as fallback
            try:
                print("🔄 Trying with retinaface detector...")
                embedding_objs = DeepFace.represent(
                    img_path=image,
                    model_name=self.model_name,
                    enforce_detection=False,
                    detector_backend='retinaface'
                )
                
                if isinstance(embedding_objs, list) and len(embedding_objs) > 0:
                    embedding_data = embedding_objs[0]
                    if isinstance(embedding_data, dict) and 'embedding' in embedding_data:
                        embedding = np.array(embedding_data['embedding'])
                        print(f"✅ Fallback embedding extracted: shape {embedding.shape}")
                        return embedding
                        
            except Exception as e2:
                print(f"❌ Fallback also failed: {e2}")
                
            # Last resort - try with mtcnn
            try:
                print("🔄 Trying with mtcnn detector...")
                embedding_objs = DeepFace.represent(
                    img_path=image,
                    model_name=self.model_name,
                    enforce_detection=False,
                    detector_backend='mtcnn'
                )
                
                if isinstance(embedding_objs, list) and len(embedding_objs) > 0:
                    embedding_data = embedding_objs[0]
                    if isinstance(embedding_data, dict) and 'embedding' in embedding_data:
                        embedding = np.array(embedding_data['embedding'])
                        print(f"✅ MTCNN embedding extracted: shape {embedding.shape}")
                        return embedding
                        
            except Exception as e3:
                print(f"❌ MTCNN also failed: {e3}")
                
            return None
    
    def calculate_similarity(self, embedding1: np.ndarray, embedding2: np.ndarray) -> float:
        """
        Calculate cosine similarity between two embeddings
        
        Args:
            embedding1: First embedding
            embedding2: Second embedding
        
        Returns:
            similarity: Cosine similarity score (0-1)
        """
        try:
            similarity = cosine_similarity([embedding1], [embedding2])[0][0]
            return float(similarity)
        except Exception as e:
            print(f"❌ Similarity calculation error: {e}")
            return 0.0
    
    def find_best_match(self, input_embedding: np.ndarray, 
                       registered_embeddings: List[Dict[str, Any]]) -> Tuple[Optional[Dict], float]:
        """
        Find best matching employee from registered embeddings
        
        Args:
            input_embedding: Input face embedding
            registered_embeddings: List of registered employee embeddings
        
        Returns:
            Tuple of (best_match_record, similarity_score)
        """
        if len(registered_embeddings) == 0:
            return None, 0.0
        
        best_match = None
        best_similarity = 0.0
        
        for record in registered_embeddings:
            similarity = self.calculate_similarity(input_embedding, record['embedding'])
            
            if similarity > best_similarity:
                best_similarity = similarity
                best_match = record
        
        return best_match, best_similarity
    
    def is_match(self, similarity: float) -> bool:
        """
        Check if similarity score indicates a match
        
        Args:
            similarity: Similarity score
        
        Returns:
            True if match, False otherwise
        """
        return similarity >= self.threshold
    
    def get_confidence_level(self, similarity: float) -> str:
        """
        Get confidence level based on similarity score
        
        Args:
            similarity: Similarity score
        
        Returns:
            Confidence level: 'high', 'medium', 'low'
        """
        if similarity >= 0.8:
            return 'high'
        elif similarity >= 0.7:
            return 'medium'
        else:
            return 'low'
    
    def validate_image(self, image: np.ndarray) -> Tuple[bool, str]:
        """
        Validate image for face recognition
        
        Args:
            image: Input image
        
        Returns:
            Tuple of (is_valid, error_message)
        """
        if image is None:
            return False, "Image is None"
        
        if len(image.shape) != 3:
            return False, "Image must be 3-channel (BGR)"
        
        height, width = image.shape[:2]
        if height < 50 or width < 50:  # Hạ từ 100 xuống 50
            return False, "Image too small (minimum 50x50)"
        
        if height > 3000 or width > 3000:  # Tăng từ 2000 lên 3000
            return False, "Image too large (maximum 3000x3000)"
        
        return True, ""