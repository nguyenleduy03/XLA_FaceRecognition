"""
Ensemble Face Recognition Module
Uses multiple DeepFace models with voting mechanism for improved accuracy
"""

from deepface import DeepFace
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import cv2
from typing import List, Dict, Tuple, Optional
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
import warnings
warnings.filterwarnings('ignore')

class EnsembleFaceRecognizer:
    def __init__(self, db):
        """
        Initialize Ensemble Face Recognizer with multiple models
        
        Args:
            db: AttendanceDB instance
        """
        self.db = db
        
        # Define ensemble models with their configurations
        self.models_config = {
            'Facenet512': {
                'threshold': 0.6,
                'weight': 0.3,  # Higher weight for more reliable model
                'embedding_size': 512
            },
            'Facenet': {
                'threshold': 0.6,
                'weight': 0.25,
                'embedding_size': 128
            },
            'ArcFace': {
                'threshold': 0.68,
                'weight': 0.25,
                'embedding_size': 512
            },
            'VGG-Face': {
                'threshold': 0.4,
                'weight': 0.2,
                'embedding_size': 2622
            }
        }
        
        # Voting strategies
        self.voting_strategy = 'weighted'  # 'majority', 'weighted', 'confidence_based'
        self.min_models_agreement = 2  # Minimum models that must agree
        
        # Performance tracking
        self.model_performance = {model: {'success': 0, 'total': 0} for model in self.models_config}
        
        print(f"✅ EnsembleFaceRecognizer initialized")
        print(f"   Models: {list(self.models_config.keys())}")
        print(f"   Voting strategy: {self.voting_strategy}")
        print(f"   Min agreement: {self.min_models_agreement}")
    
    def extract_embedding_single_model(self, image: np.ndarray, model_name: str) -> Optional[np.ndarray]:
        """
        Extract embedding using single model
        
        Args:
            image: Input image (BGR format)
            model_name: DeepFace model name
            
        Returns:
            embedding: numpy array or None if failed
        """
        try:
            start_time = time.time()
            
            embedding_objs = DeepFace.represent(
                img_path=image,
                model_name=model_name,
                enforce_detection=True,
                detector_backend='opencv'
            )
            
            if len(embedding_objs) > 0:
                embedding = np.array(embedding_objs[0]['embedding'])
                
                # Update performance tracking
                self.model_performance[model_name]['success'] += 1
                self.model_performance[model_name]['total'] += 1
                
                processing_time = time.time() - start_time
                print(f"✅ {model_name}: embedding extracted ({processing_time:.2f}s)")
                
                return embedding
            
            self.model_performance[model_name]['total'] += 1
            print(f"❌ {model_name}: No face detected")
            return None
            
        except Exception as e:
            self.model_performance[model_name]['total'] += 1
            print(f"❌ {model_name}: Error - {str(e)[:50]}...")
            return None
    
    def extract_ensemble_embeddings(self, image: np.ndarray) -> Dict[str, np.ndarray]:
        """
        Extract embeddings using all models in parallel
        
        Args:
            image: Input image (BGR format)
            
        Returns:
            embeddings: Dict mapping model_name -> embedding
        """
        embeddings = {}
        
        # Use ThreadPoolExecutor for parallel processing
        with ThreadPoolExecutor(max_workers=len(self.models_config)) as executor:
            # Submit all model extraction tasks
            future_to_model = {
                executor.submit(self.extract_embedding_single_model, image, model_name): model_name
                for model_name in self.models_config.keys()
            }
            
            # Collect results as they complete
            for future in as_completed(future_to_model):
                model_name = future_to_model[future]
                try:
                    embedding = future.result(timeout=30)  # 30s timeout per model
                    if embedding is not None:
                        embeddings[model_name] = embedding
                except Exception as e:
                    print(f"❌ {model_name}: Future error - {e}")
        
        print(f"✅ Ensemble extraction: {len(embeddings)}/{len(self.models_config)} models succeeded")
        return embeddings
    
    def calculate_similarity_scores(self, input_embeddings: Dict[str, np.ndarray], 
                                  stored_embeddings: Dict[str, np.ndarray]) -> Dict[str, float]:
        """
        Calculate similarity scores between input and stored embeddings
        
        Args:
            input_embeddings: Dict of input embeddings per model
            stored_embeddings: Dict of stored embeddings per model
            
        Returns:
            similarities: Dict mapping model_name -> similarity_score
        """
        similarities = {}
        
        for model_name in input_embeddings:
            if model_name in stored_embeddings:
                try:
                    similarity = cosine_similarity(
                        [input_embeddings[model_name]],
                        [stored_embeddings[model_name]]
                    )[0][0]
                    similarities[model_name] = float(similarity)
                except Exception as e:
                    print(f"❌ Similarity calculation error for {model_name}: {e}")
                    similarities[model_name] = 0.0
        
        return similarities
    
    def ensemble_voting(self, similarities: Dict[str, float]) -> Tuple[bool, float, Dict]:
        """
        Apply ensemble voting to determine final recognition result
        
        Args:
            similarities: Dict mapping model_name -> similarity_score
            
        Returns:
            (is_match, confidence_score, voting_details)
        """
        voting_details = {
            'individual_votes': {},
            'strategy': self.voting_strategy,
            'agreement_count': 0
        }
        
        # Get individual model votes
        votes = []
        weighted_sum = 0.0
        total_weight = 0.0
        
        for model_name, similarity in similarities.items():
            threshold = self.models_config[model_name]['threshold']
            weight = self.models_config[model_name]['weight']
            
            is_match = similarity >= threshold
            votes.append(is_match)
            
            voting_details['individual_votes'][model_name] = {
                'similarity': similarity,
                'threshold': threshold,
                'vote': is_match,
                'weight': weight
            }
            
            if is_match:
                weighted_sum += similarity * weight
                total_weight += weight
        
        voting_details['agreement_count'] = sum(votes)
        
        # Apply voting strategy
        if self.voting_strategy == 'majority':
            # Simple majority vote
            is_match = sum(votes) >= len(votes) / 2
            confidence_score = sum(votes) / len(votes)
            
        elif self.voting_strategy == 'weighted':
            # Weighted average of similarities
            if total_weight > 0:
                confidence_score = weighted_sum / total_weight
                # Require minimum agreement + weighted threshold
                is_match = (voting_details['agreement_count'] >= self.min_models_agreement and 
                           confidence_score >= 0.6)
            else:
                is_match = False
                confidence_score = 0.0
                
        elif self.voting_strategy == 'confidence_based':
            # High confidence if multiple models agree with high similarity
            high_confidence_votes = sum(1 for s in similarities.values() if s >= 0.8)
            medium_confidence_votes = sum(1 for s in similarities.values() if 0.6 <= s < 0.8)
            
            if high_confidence_votes >= 2:
                is_match = True
                confidence_score = 0.9
            elif high_confidence_votes >= 1 and medium_confidence_votes >= 1:
                is_match = True
                confidence_score = 0.75
            elif medium_confidence_votes >= 2:
                is_match = True
                confidence_score = 0.6
            else:
                is_match = False
                confidence_score = max(similarities.values()) if similarities else 0.0
        
        voting_details['final_decision'] = {
            'is_match': is_match,
            'confidence_score': confidence_score,
            'reasoning': f"Agreement: {voting_details['agreement_count']}/{len(similarities)}"
        }
        
        return is_match, confidence_score, voting_details
    
    def register_face(self, employee_id: str, name: str, department: str, 
                     images: List[np.ndarray], position: str = '', 
                     email: str = '', phone: str = '') -> Dict:
        """
        Register employee with ensemble embeddings
        
        Args:
            employee_id: Employee ID
            name: Employee name
            department: Department
            images: List of face images
            position: Job position
            email: Email
            phone: Phone
            
        Returns:
            Registration result dict
        """
        try:
            # Check if employee exists
            existing = self.db.get_employee(employee_id)
            if existing:
                return {
                    'success': False,
                    'message': f'Employee {employee_id} already exists'
                }
            
            # Add employee to database
            success = self.db.add_employee(employee_id, name, department, position, email, phone)
            if not success:
                return {
                    'success': False,
                    'message': 'Failed to add employee to database'
                }
            
            # Process all images and extract ensemble embeddings
            total_embeddings = 0
            failed_images = 0
            
            for i, image in enumerate(images):
                print(f"\n📸 Processing image {i+1}/{len(images)} for {name}...")
                
                # Extract ensemble embeddings
                embeddings = self.extract_ensemble_embeddings(image)
                
                if len(embeddings) >= self.min_models_agreement:
                    # Store embeddings for each model
                    for model_name, embedding in embeddings.items():
                        self.db.add_ensemble_embedding(employee_id, model_name, embedding)
                        total_embeddings += 1
                    
                    print(f"✅ Stored {len(embeddings)} embeddings for image {i+1}")
                else:
                    failed_images += 1
                    print(f"❌ Failed to extract sufficient embeddings for image {i+1}")
            
            if total_embeddings == 0:
                # No embeddings extracted, delete employee
                self.db.delete_employee(employee_id)
                return {
                    'success': False,
                    'message': 'No face detected in any image'
                }
            
            print(f"\n✅ Registration complete for {name}")
            print(f"   Total embeddings: {total_embeddings}")
            print(f"   Failed images: {failed_images}")
            
            return {
                'success': True,
                'employee_id': employee_id,
                'total_embeddings': total_embeddings,
                'failed_images': failed_images,
                'models_used': list(self.models_config.keys()),
                'message': f'Successfully registered {name} with ensemble embeddings'
            }
            
        except Exception as e:
            print(f"❌ Registration error: {e}")
            return {
                'success': False,
                'message': str(e)
            }
    
    def recognize_face(self, image: np.ndarray) -> Dict:
        """
        Recognize face using ensemble method
        
        Args:
            image: Input image (BGR format)
            
        Returns:
            Recognition result dict
        """
        try:
            print("\n🔍 Starting ensemble face recognition...")
            
            # Extract ensemble embeddings from input image
            input_embeddings = self.extract_ensemble_embeddings(image)
            
            if len(input_embeddings) < self.min_models_agreement:
                return {
                    'recognized': False,
                    'message': f'Insufficient models extracted embeddings ({len(input_embeddings)}/{self.min_models_agreement})'
                }
            
            # Get all registered employees with ensemble embeddings
            registered_employees = self.db.get_all_ensemble_embeddings()
            
            if len(registered_employees) == 0:
                return {
                    'recognized': False,
                    'message': 'No employees registered yet'
                }
            
            print(f"🔍 Comparing with {len(registered_employees)} registered employees...")
            
            # Find best match using ensemble voting
            best_match = None
            best_confidence = 0.0
            best_voting_details = None
            
            for employee_id, employee_data in registered_employees.items():
                print(f"\n👤 Checking {employee_data['name']}...")
                
                # Get average embeddings for this employee across all models
                avg_embeddings = {}
                for model_name in input_embeddings.keys():
                    if model_name in employee_data['embeddings']:
                        # Average all embeddings for this model
                        model_embeddings = employee_data['embeddings'][model_name]
                        avg_embedding = np.mean(model_embeddings, axis=0)
                        avg_embeddings[model_name] = avg_embedding
                
                if len(avg_embeddings) >= self.min_models_agreement:
                    # Calculate similarities
                    similarities = self.calculate_similarity_scores(input_embeddings, avg_embeddings)
                    
                    # Apply ensemble voting
                    is_match, confidence, voting_details = self.ensemble_voting(similarities)
                    
                    print(f"   Confidence: {confidence:.3f}, Match: {is_match}")
                    
                    if is_match and confidence > best_confidence:
                        best_confidence = confidence
                        best_match = employee_data
                        best_voting_details = voting_details
            
            if best_match:
                # Determine confidence level
                if best_confidence >= 0.8:
                    confidence_level = 'high'
                elif best_confidence >= 0.65:
                    confidence_level = 'medium'
                else:
                    confidence_level = 'low'
                
                print(f"\n✅ Recognition successful!")
                print(f"   Employee: {best_match['name']}")
                print(f"   Confidence: {best_confidence:.3f} ({confidence_level})")
                
                return {
                    'recognized': True,
                    'employee_id': best_match['employee_id'],
                    'name': best_match['name'],
                    'department': best_match['department'],
                    'confidence_score': float(best_confidence),
                    'confidence_level': confidence_level,
                    'ensemble_details': best_voting_details,
                    'models_used': list(input_embeddings.keys())
                }
            
            print(f"\n❌ No match found (best confidence: {best_confidence:.3f})")
            return {
                'recognized': False,
                'message': f'No match found (best confidence: {best_confidence:.3f})',
                'models_used': list(input_embeddings.keys())
            }
            
        except Exception as e:
            print(f"❌ Recognition error: {e}")
            return {
                'recognized': False,
                'message': str(e)
            }
    
    def get_performance_stats(self) -> Dict:
        """
        Get performance statistics for all models
        
        Returns:
            Performance statistics dict
        """
        stats = {}
        for model_name, perf in self.model_performance.items():
            if perf['total'] > 0:
                success_rate = perf['success'] / perf['total']
                stats[model_name] = {
                    'success_count': perf['success'],
                    'total_attempts': perf['total'],
                    'success_rate': round(success_rate, 3),
                    'weight': self.models_config[model_name]['weight']
                }
            else:
                stats[model_name] = {
                    'success_count': 0,
                    'total_attempts': 0,
                    'success_rate': 0.0,
                    'weight': self.models_config[model_name]['weight']
                }
        
        return {
            'individual_models': stats,
            'voting_strategy': self.voting_strategy,
            'min_agreement': self.min_models_agreement
        }
    
    def update_model_weights(self, performance_based: bool = True):
        """
        Update model weights based on performance
        
        Args:
            performance_based: Whether to adjust weights based on success rates
        """
        if not performance_based:
            return
        
        total_weight = 0.0
        for model_name in self.models_config:
            perf = self.model_performance[model_name]
            if perf['total'] > 0:
                success_rate = perf['success'] / perf['total']
                # Adjust weight based on success rate
                new_weight = max(0.1, success_rate)  # Minimum weight of 0.1
                self.models_config[model_name]['weight'] = new_weight
                total_weight += new_weight
        
        # Normalize weights to sum to 1.0
        if total_weight > 0:
            for model_name in self.models_config:
                self.models_config[model_name]['weight'] /= total_weight
        
        print("✅ Model weights updated based on performance")
        for model_name, config in self.models_config.items():
            print(f"   {model_name}: {config['weight']:.3f}")