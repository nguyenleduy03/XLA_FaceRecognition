"""
MediaPipe Face Mesh - Real 468 Landmarks Detection

This module uses Google's MediaPipe Face Mesh for accurate facial landmark detection.
Provides 468 3D landmarks covering the entire face with high precision.
"""

import cv2
import numpy as np
import mediapipe as mp


class MediaPipeLandmarkDetector:
    """
    Real Face Landmark Detector using MediaPipe Face Mesh
    
    Provides 468 accurate 3D landmarks:
    - Face oval
    - Eyes (left and right with detailed contours)
    - Eyebrows
    - Nose
    - Mouth (lips and inner mouth)
    - Face contour
    """
    
    def __init__(self):
        """Initialize MediaPipe Face Mesh"""
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            refine_landmarks=True,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
    
    def detect_landmarks(self, image):
        """
        Detect 468 facial landmarks using MediaPipe
        
        Args:
            image: Input image (BGR format from OpenCV)
            
        Returns:
            dict: All 468 landmarks + grouped features
        """
        # Convert BGR to RGB
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Process
        results = self.face_mesh.process(image_rgb)
        
        # Initialize result
        landmark_data = {
            'face_detected': False,
            'all_landmarks': [],
            'left_eye': [],
            'right_eye': [],
            'nose': [],
            'mouth': []
        }
        
        if not results.multi_face_landmarks:
            return landmark_data
        
        # Get first face
        face_landmarks = results.multi_face_landmarks[0]
        landmark_data['face_detected'] = True
        
        # Get image dimensions
        h, w, _ = image.shape
        
        # Convert all 468 landmarks
        all_landmarks = []
        for landmark in face_landmarks.landmark:
            x = int(landmark.x * w)
            y = int(landmark.y * h)
            z = float(landmark.z)
            all_landmarks.append({'x': x, 'y': y, 'z': z})
        
        landmark_data['all_landmarks'] = all_landmarks
        
        # MediaPipe Face Mesh landmark indices
        # Left eye: 33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246
        LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        # Right eye: 362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398
        RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        # Nose: 1, 2, 98, 327, 168, 6, 197, 195, 5, 4
        NOSE = [1, 2, 98, 327, 168, 6, 197, 195, 5, 4]
        # Mouth: 61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95
        MOUTH = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95]
        
        landmark_data['left_eye'] = [all_landmarks[i] for i in LEFT_EYE]
        landmark_data['right_eye'] = [all_landmarks[i] for i in RIGHT_EYE]
        landmark_data['nose'] = [all_landmarks[i] for i in NOSE]
        landmark_data['mouth'] = [all_landmarks[i] for i in MOUTH]
        
        return landmark_data
    
    def calculate_face_orientation(self, landmarks):
        """Calculate face orientation from landmarks"""
        if not landmarks or len(landmarks) < 468:
            return {'yaw': 0.0, 'pitch': 0.0, 'roll': 0.0}
        
        # Use key points
        nose_tip = landmarks[1]
        chin = landmarks[152]
        left_eye = landmarks[33]
        right_eye = landmarks[263]
        
        # Calculate orientation
        eye_center_x = (left_eye['x'] + right_eye['x']) / 2
        eye_center_y = (left_eye['y'] + right_eye['y']) / 2
        
        yaw = (nose_tip['x'] - eye_center_x) * 0.5
        pitch = (nose_tip['y'] - eye_center_y) * 0.3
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
        if not landmarks or len(landmarks) < 468:
            return 0.0
        
        left_eye_center = landmarks[33]
        right_eye_center = landmarks[263]
        
        distance = np.sqrt(
            (right_eye_center['x'] - left_eye_center['x']) ** 2 +
            (right_eye_center['y'] - left_eye_center['y']) ** 2
        )
        
        return float(distance)
    
    def close(self):
        """Release resources"""
        self.face_mesh.close()


# Singleton instance
_mediapipe_detector = None

def get_mediapipe_detector():
    """Get or create MediaPipe detector instance"""
    global _mediapipe_detector
    if _mediapipe_detector is None:
        _mediapipe_detector = MediaPipeLandmarkDetector()
    return _mediapipe_detector
