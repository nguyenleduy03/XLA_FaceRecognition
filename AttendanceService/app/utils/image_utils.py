"""
Image utility functions
"""

import cv2
import numpy as np
import base64
from typing import Optional, Tuple

def decode_base64_image(image_data: str) -> Optional[np.ndarray]:
    """
    Decode base64 image to numpy array
    
    Args:
        image_data: Base64 encoded image string
    
    Returns:
        Decoded image as numpy array or None if failed
    """
    try:
        # Remove data:image/jpeg;base64, prefix if exists
        if ',' in image_data:
            image_data = image_data.split(',')[1]
        
        # Decode base64
        img_bytes = base64.b64decode(image_data)
        img_array = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        
        return img
        
    except Exception as e:
        print(f"❌ Base64 image decode error: {e}")
        return None

def decode_file_image(file) -> Optional[np.ndarray]:
    """
    Decode uploaded file to numpy array
    
    Args:
        file: Uploaded file object
    
    Returns:
        Decoded image as numpy array or None if failed
    """
    try:
        file_bytes = np.frombuffer(file.read(), np.uint8)
        img = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        
        return img
        
    except Exception as e:
        print(f"❌ File image decode error: {e}")
        return None

def validate_image_format(filename: str) -> bool:
    """
    Validate image file format
    
    Args:
        filename: Name of the file
    
    Returns:
        True if valid format, False otherwise
    """
    allowed_extensions = ['jpg', 'jpeg', 'png', 'bmp']
    
    if '.' not in filename:
        return False
    
    extension = filename.rsplit('.', 1)[1].lower()
    return extension in allowed_extensions

def resize_image(image: np.ndarray, max_size: Tuple[int, int] = (800, 600)) -> np.ndarray:
    """
    Resize image while maintaining aspect ratio
    
    Args:
        image: Input image
        max_size: Maximum size (width, height)
    
    Returns:
        Resized image
    """
    try:
        height, width = image.shape[:2]
        max_width, max_height = max_size
        
        # Calculate scaling factor
        scale = min(max_width / width, max_height / height)
        
        if scale < 1:
            new_width = int(width * scale)
            new_height = int(height * scale)
            
            resized = cv2.resize(image, (new_width, new_height), 
                               interpolation=cv2.INTER_AREA)
            return resized
        
        return image
        
    except Exception as e:
        print(f"❌ Image resize error: {e}")
        return image

def enhance_image_quality(image: np.ndarray) -> np.ndarray:
    """
    Enhance image quality for better face recognition
    
    Args:
        image: Input image
    
    Returns:
        Enhanced image
    """
    try:
        # Convert to LAB color space
        lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
        
        # Apply CLAHE to L channel
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        lab[:, :, 0] = clahe.apply(lab[:, :, 0])
        
        # Convert back to BGR
        enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
        
        return enhanced
        
    except Exception as e:
        print(f"❌ Image enhancement error: {e}")
        return image