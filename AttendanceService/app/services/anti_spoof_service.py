"""
Anti-Spoofing Service for Face Liveness Detection
"""

import os
import cv2
import numpy as np
import time
from typing import Tuple, Optional

from app.anti_spoof.anti_spoof_predict import AntiSpoofPredict
from app.anti_spoof.generate_patches import CropImage
from app.anti_spoof.utility import parse_model_name


class AntiSpoofService:
    """Anti-spoofing service using MiniFASNet models"""
    
    def __init__(self):
        """Initialize anti-spoofing service"""
        self.device_id = 0  # CPU
        self.model_dir = os.path.join(os.path.dirname(__file__), '..', '..', 'resources', 'anti_spoof_models')
        
        # Initialize predictor and cropper
        self.model_test = AntiSpoofPredict(self.device_id)
        self.image_cropper = CropImage()
        
        print(f"✅ AntiSpoofService initialized")
        print(f"   Model directory: {self.model_dir}")
        print(f"   Available models: {os.listdir(self.model_dir) if os.path.exists(self.model_dir) else 'None'}")
    
    def check_image_ratio(self, image: np.ndarray) -> np.ndarray:
        """
        Adjust image to appropriate ratio for anti-spoofing
        
        Args:
            image: Input image
            
        Returns:
            Adjusted image
        """
        height, width = image.shape[:2]
        
        # Target ratio 3:4 (width:height)
        target_ratio = 3/4
        current_ratio = width / height
        
        # Allow some tolerance
        if abs(current_ratio - target_ratio) > 0.1:
            if current_ratio > target_ratio:
                # Too wide, crop width
                new_width = int(height * target_ratio)
                start_x = (width - new_width) // 2
                image = image[:, start_x:start_x+new_width]
            else:
                # Too tall, crop height
                new_height = int(width / target_ratio)
                start_y = (height - new_height) // 2
                image = image[start_y:start_y+new_height, :]
        
        return image
    
    def detect_liveness(self, image: np.ndarray) -> Tuple[bool, float, str]:
        """
        Detect if face in image is real (live) or fake (spoof)
        
        Args:
            image: Input image (BGR format)
            
        Returns:
            Tuple of (is_real, confidence, label)
        """
        try:
            print(f"🔍 Anti-spoof processing image shape: {image.shape}")
            
            # Check if model directory exists
            if not os.path.exists(self.model_dir):
                print(f"❌ Model directory not found: {self.model_dir}")
                return False, 0.0, "MODEL_NOT_FOUND"
            
            # Adjust image ratio
            adjusted_image = self.check_image_ratio(image)
            print(f"🔍 Adjusted image shape: {adjusted_image.shape}")
            
            # Get face bounding box
            try:
                image_bbox = self.model_test.get_bbox(adjusted_image)
                print(f"🔍 Face bbox: {image_bbox}")
            except Exception as e:
                print(f"❌ Face detection error: {e}")
                return False, 0.0, "NO_FACE_DETECTED"
            
            # Initialize prediction
            prediction = np.zeros((1, 3))
            test_speed = 0
            model_count = 0
            
            # Process each model
            for model_name in os.listdir(self.model_dir):
                if not model_name.endswith('.pth'):
                    continue
                    
                try:
                    h_input, w_input, model_type, scale = parse_model_name(model_name)
                    
                    param = {
                        "org_img": adjusted_image,
                        "bbox": image_bbox,
                        "scale": scale,
                        "out_w": w_input,
                        "out_h": h_input,
                        "crop": True,
                    }
                    
                    if scale is None:
                        param["crop"] = False
                    
                    img = self.image_cropper.crop(**param)
                    
                    start = time.time()
                    model_prediction = self.model_test.predict(img, os.path.join(self.model_dir, model_name))
                    prediction += model_prediction
                    test_speed += time.time() - start
                    model_count += 1
                    
                    print(f"🔍 Model {model_name}: {model_prediction}")
                    
                except Exception as e:
                    print(f"❌ Error processing model {model_name}: {e}")
                    continue
            
            if model_count == 0:
                print("❌ No models processed successfully")
                return False, 0.0, "MODEL_ERROR"
            
            # Get final prediction
            label = np.argmax(prediction)  # 0: FAKE, 1: REAL, 2: UNKNOWN
            confidence = float(prediction[0][label] / model_count)
            
            # Map labels
            label_map = {0: "FAKE", 1: "REAL", 2: "UNKNOWN"}
            label_str = label_map.get(label, "UNKNOWN")
            
            is_real = (label == 1)
            
            print(f"🔍 Anti-spoof result: {label_str} (confidence: {confidence:.3f})")
            
            return is_real, confidence, label_str
            
        except Exception as e:
            print(f"❌ Anti-spoof detection error: {e}")
            return False, 0.0, "ERROR"
    
    def get_liveness_threshold(self) -> float:
        """Get minimum confidence threshold for liveness"""
        return 0.5  # Adjust based on your requirements
    
    def is_live_face(self, image: np.ndarray) -> Tuple[bool, dict]:
        """
        Check if face is live with detailed results
        
        Args:
            image: Input image
            
        Returns:
            Tuple of (is_live, details)
        """
        is_real, confidence, label = self.detect_liveness(image)
        
        threshold = self.get_liveness_threshold()
        is_live = is_real and confidence >= threshold
        
        details = {
            'is_real': bool(is_real),
            'confidence': float(confidence),
            'label': str(label),
            'threshold': float(threshold),
            'passed': bool(is_live)
        }
        
        return is_live, details