"""
Improved Landmark Detection using OpenCV
Uses face + eye detection for more accurate landmarks
"""

import cv2
import numpy as np


class ImprovedLandmarkDetector:
    """
    Improved landmark detector using OpenCV cascades
    - Face detection: Haar Cascade
    - Eye detection: Haar Cascade for eyes
    - More accurate than geometric approximation
    """
    
    def __init__(self):
        """Initialize OpenCV cascades"""
        # Face detector
        face_cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        self.face_cascade = cv2.CascadeClassifier(face_cascade_path)
        
        # Eye detector
        eye_cascade_path = cv2.data.haarcascades + 'haarcascade_eye.xml'
        self.eye_cascade = cv2.CascadeClassifier(eye_cascade_path)
        
        # Mouth detector (if available)
        try:
            mouth_cascade_path = cv2.data.haarcascades + 'haarcascade_smile.xml'
            self.mouth_cascade = cv2.CascadeClassifier(mouth_cascade_path)
        except:
            self.mouth_cascade = None
    
    def detect_landmarks(self, image):
        """
        Detect facial landmarks using OpenCV cascades
        
        Returns more accurate landmarks by detecting actual eyes
        """
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        # Detect face
        faces = self.face_cascade.detectMultiScale(
            gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30)
        )
        
        landmark_data = {
            'face_detected': False,
            'all_landmarks': [],
            'left_eye': [],
            'right_eye': [],
            'nose': [],
            'mouth': []
        }
        
        if len(faces) == 0:
            return landmark_data
        
        # Get first face
        (fx, fy, fw, fh) = faces[0]
        landmark_data['face_detected'] = True
        
        # Detect eyes in face region
        face_roi = gray[fy:fy+fh, fx:fx+fw]
        eyes = self.eye_cascade.detectMultiScale(
            face_roi, scaleFactor=1.1, minNeighbors=10, minSize=(20, 20)
        )
        
        # Sort eyes by x position (left to right)
        eyes = sorted(eyes, key=lambda e: e[0])
        
        # Generate landmarks
        all_landmarks = []
        
        # If we detected 2 eyes, use real positions
        if len(eyes) >= 2:
            # Left eye (first detected)
            (ex1, ey1, ew1, eh1) = eyes[0]
            left_eye_center_x = fx + ex1 + ew1 // 2
            left_eye_center_y = fy + ey1 + eh1 // 2
            
            # Right eye (second detected)
            (ex2, ey2, ew2, eh2) = eyes[1]
            right_eye_center_x = fx + ex2 + ew2 // 2
            right_eye_center_y = fy + ey2 + eh2 // 2
            
            # Generate eye landmarks around detected centers
            left_eye_landmarks = self._generate_eye_landmarks(
                left_eye_center_x, left_eye_center_y, ew1, eh1
            )
            right_eye_landmarks = self._generate_eye_landmarks(
                right_eye_center_x, right_eye_center_y, ew2, eh2
            )
            
            landmark_data['left_eye'] = left_eye_landmarks
            landmark_data['right_eye'] = right_eye_landmarks
            
            # Estimate nose position (between and below eyes)
            nose_x = (left_eye_center_x + right_eye_center_x) // 2
            nose_y = (left_eye_center_y + right_eye_center_y) // 2 + int(fh * 0.2)
            nose_landmarks = self._generate_nose_landmarks(nose_x, nose_y, fw)
            landmark_data['nose'] = nose_landmarks
            
            # Estimate mouth position (below nose)
            mouth_x = nose_x
            mouth_y = nose_y + int(fh * 0.25)
            mouth_landmarks = self._generate_mouth_landmarks(mouth_x, mouth_y, fw)
            landmark_data['mouth'] = mouth_landmarks
            
        else:
            # Fallback to geometric approximation
            cx, cy = fx + fw // 2, fy + fh // 2
            
            # Eyes
            left_eye_x = fx + int(fw * 0.3)
            left_eye_y = fy + int(fh * 0.4)
            landmark_data['left_eye'] = self._generate_eye_landmarks(
                left_eye_x, left_eye_y, int(fw * 0.15), int(fh * 0.1)
            )
            
            right_eye_x = fx + int(fw * 0.7)
            right_eye_y = fy + int(fh * 0.4)
            landmark_data['right_eye'] = self._generate_eye_landmarks(
                right_eye_x, right_eye_y, int(fw * 0.15), int(fh * 0.1)
            )
            
            # Nose
            nose_x = cx
            nose_y = cy
            landmark_data['nose'] = self._generate_nose_landmarks(nose_x, nose_y, fw)
            
            # Mouth
            mouth_x = cx
            mouth_y = fy + int(fh * 0.75)
            landmark_data['mouth'] = self._generate_mouth_landmarks(mouth_x, mouth_y, fw)
        
        # Collect all landmarks
        all_landmarks = (
            landmark_data['left_eye'] +
            landmark_data['right_eye'] +
            landmark_data['nose'] +
            landmark_data['mouth']
        )
        landmark_data['all_landmarks'] = all_landmarks
        
        return landmark_data
    
    def _generate_eye_landmarks(self, cx, cy, w, h):
        """Generate ellipse landmarks around eye center"""
        landmarks = []
        num_points = 16
        for i in range(num_points):
            angle = (i / num_points) * 2 * np.pi
            x = int(cx + np.cos(angle) * w * 0.5)
            y = int(cy + np.sin(angle) * h * 0.5)
            landmarks.append({'x': x, 'y': y, 'z': 0.0})
        return landmarks
    
    def _generate_nose_landmarks(self, cx, cy, face_width):
        """Generate nose landmarks"""
        landmarks = []
        # Nose bridge (vertical line)
        for i in range(5):
            y = cy - int(face_width * 0.1) + i * int(face_width * 0.05)
            landmarks.append({'x': cx, 'y': y, 'z': 0.0})
        
        # Nose base (horizontal line)
        for i in range(-2, 3):
            x = cx + i * int(face_width * 0.05)
            landmarks.append({'x': x, 'y': cy + int(face_width * 0.1), 'z': 0.0})
        
        return landmarks
    
    def _generate_mouth_landmarks(self, cx, cy, face_width):
        """Generate mouth landmarks"""
        landmarks = []
        num_points = 20
        mouth_width = face_width * 0.35
        mouth_height = face_width * 0.15
        
        for i in range(num_points):
            angle = (i / num_points) * 2 * np.pi
            x = int(cx + np.cos(angle) * mouth_width)
            y = int(cy + np.sin(angle) * mouth_height)
            landmarks.append({'x': x, 'y': y, 'z': 0.0})
        
        return landmarks
    
    def calculate_face_orientation(self, landmarks):
        """Calculate face orientation"""
        if not landmarks or len(landmarks) < 40:
            return {'yaw': 0.0, 'pitch': 0.0, 'roll': 0.0}
        
        # Use first few landmarks as eyes
        left_eye = landmarks[8] if len(landmarks) > 8 else landmarks[0]
        right_eye = landmarks[24] if len(landmarks) > 24 else landmarks[-1]
        nose = landmarks[32] if len(landmarks) > 32 else landmarks[len(landmarks)//2]
        
        eye_center_x = (left_eye['x'] + right_eye['x']) / 2
        eye_center_y = (left_eye['y'] + right_eye['y']) / 2
        
        yaw = (nose['x'] - eye_center_x) * 0.5
        pitch = (nose['y'] - eye_center_y) * 0.3
        roll = np.arctan2(
            right_eye['y'] - left_eye['y'],
            right_eye['x'] - left_eye['x']
        ) * 180 / np.pi
        
        return {
            'yaw': float(yaw),
            'pitch': float(pitch),
            'roll': float(roll)
        }
    
    def calculate_eye_distance(self, landmarks):
        """Calculate inter-eye distance"""
        if not landmarks or len(landmarks) < 40:
            return 0.0
        
        left_eye_center = landmarks[8] if len(landmarks) > 8 else landmarks[0]
        right_eye_center = landmarks[24] if len(landmarks) > 24 else landmarks[-1]
        
        distance = np.sqrt(
            (right_eye_center['x'] - left_eye_center['x']) ** 2 +
            (right_eye_center['y'] - left_eye_center['y']) ** 2
        )
        
        return float(distance)
    
    def close(self):
        """Release resources"""
        pass


# Singleton
_improved_detector = None

def get_improved_detector():
    """Get or create improved detector"""
    global _improved_detector
    if _improved_detector is None:
        _improved_detector = ImprovedLandmarkDetector()
    return _improved_detector
