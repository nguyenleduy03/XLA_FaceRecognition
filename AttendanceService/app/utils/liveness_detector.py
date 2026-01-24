"""
Liveness Detection Module

Purpose:
    - Detect real human interaction vs replay attacks
    - Require active user participation
    
Methods:
    1. Blink Detection - Eye Aspect Ratio (EAR)
    2. Head Movement - Yaw angle tracking
    3. Mouth Opening - Mouth Aspect Ratio (MAR)
    4. Smile Detection - Emotion analysis
    
Academic Context:
    - Active liveness detection (challenge-response)
    - Prevents video replay attacks
    - Complements passive anti-spoofing
"""

import numpy as np
from collections import deque


class LivenessDetector:
    """
    Active Liveness Detection using facial landmarks and movements
    """
    
    def __init__(self):
        # Thresholds
        self.EAR_THRESHOLD = 0.21  # Eye Aspect Ratio for blink
        self.MAR_THRESHOLD = 0.5   # Mouth Aspect Ratio for open mouth
        self.YAW_LEFT_THRESHOLD = -15  # Degrees
        self.YAW_RIGHT_THRESHOLD = 15  # Degrees
        
        # State tracking
        self.blink_counter = 0
        self.frame_counter = 0
        self.ear_history = deque(maxlen=3)  # Last 3 frames
        
        # Challenge state
        self.current_challenge = None
        self.challenge_completed = False
        
    def calculate_ear(self, eye_landmarks):
        """
        Calculate Eye Aspect Ratio (EAR)
        
        EAR = (||p2-p6|| + ||p3-p5||) / (2 * ||p1-p4||)
        
        Where p1-p6 are eye landmark points
        EAR < 0.2 indicates closed eye
        """
        if len(eye_landmarks) < 6:
            return 0.3  # Default open eye
        
        # Vertical distances
        A = self._euclidean_distance(eye_landmarks[1], eye_landmarks[5])
        B = self._euclidean_distance(eye_landmarks[2], eye_landmarks[4])
        
        # Horizontal distance
        C = self._euclidean_distance(eye_landmarks[0], eye_landmarks[3])
        
        # EAR formula
        ear = (A + B) / (2.0 * C + 1e-6)
        return ear
    
    def calculate_mar(self, mouth_landmarks):
        """
        Calculate Mouth Aspect Ratio (MAR)
        
        MAR = ||p2-p8|| / ||p1-p5||
        
        MAR > 0.5 indicates open mouth
        """
        if len(mouth_landmarks) < 8:
            return 0.0
        
        # Vertical distance (top to bottom)
        vertical = self._euclidean_distance(mouth_landmarks[2], mouth_landmarks[8])
        
        # Horizontal distance (left to right)
        horizontal = self._euclidean_distance(mouth_landmarks[0], mouth_landmarks[4])
        
        mar = vertical / (horizontal + 1e-6)
        return mar
    
    def detect_blink(self, left_eye, right_eye):
        """
        Detect eye blink using EAR
        
        Returns:
            - is_blinking: bool
            - blink_count: int
        """
        # Calculate EAR for both eyes
        left_ear = self.calculate_ear(left_eye)
        right_ear = self.calculate_ear(right_eye)
        
        # Average EAR
        avg_ear = (left_ear + right_ear) / 2.0
        
        # Add to history
        self.ear_history.append(avg_ear)
        
        # Detect blink (EAR drops below threshold)
        is_blinking = avg_ear < self.EAR_THRESHOLD
        
        # Count blinks (transition from open to closed)
        if len(self.ear_history) >= 2:
            prev_ear = self.ear_history[-2]
            if prev_ear >= self.EAR_THRESHOLD and avg_ear < self.EAR_THRESHOLD:
                self.blink_counter += 1
        
        return is_blinking, self.blink_counter
    
    def detect_head_movement(self, yaw_angle):
        """
        Detect head turning left/right
        
        Returns:
            - direction: 'left', 'right', 'center'
            - angle: float
        """
        if yaw_angle < self.YAW_LEFT_THRESHOLD:
            return 'left', yaw_angle
        elif yaw_angle > self.YAW_RIGHT_THRESHOLD:
            return 'right', yaw_angle
        else:
            return 'center', yaw_angle
    
    def detect_mouth_open(self, mouth_landmarks):
        """
        Detect if mouth is open
        
        Returns:
            - is_open: bool
            - mar: float
        """
        mar = self.calculate_mar(mouth_landmarks)
        is_open = mar > self.MAR_THRESHOLD
        return is_open, mar
    
    def detect_smile(self, emotion_scores):
        """
        Detect smile using emotion analysis
        
        Returns:
            - is_smiling: bool
            - confidence: float
        """
        if 'happy' not in emotion_scores:
            return False, 0.0
        
        happy_score = emotion_scores['happy']
        is_smiling = happy_score > 70.0
        
        return is_smiling, happy_score
    
    def _euclidean_distance(self, point1, point2):
        """Calculate Euclidean distance between two points"""
        if isinstance(point1, dict):
            x1, y1 = point1['x'], point1['y']
            x2, y2 = point2['x'], point2['y']
        else:
            x1, y1 = point1
            x2, y2 = point2
        
        return np.sqrt((x2 - x1)**2 + (y2 - y1)**2)
    
    def reset(self):
        """Reset detector state"""
        self.blink_counter = 0
        self.frame_counter = 0
        self.ear_history.clear()
        self.current_challenge = None
        self.challenge_completed = False


# Example usage
if __name__ == '__main__':
    detector = LivenessDetector()
    
    # Simulate eye landmarks (6 points per eye)
    left_eye = [
        {'x': 100, 'y': 200},
        {'x': 105, 'y': 195},
        {'x': 110, 'y': 195},
        {'x': 115, 'y': 200},
        {'x': 110, 'y': 205},
        {'x': 105, 'y': 205}
    ]
    
    right_eye = [
        {'x': 150, 'y': 200},
        {'x': 155, 'y': 195},
        {'x': 160, 'y': 195},
        {'x': 165, 'y': 200},
        {'x': 160, 'y': 205},
        {'x': 155, 'y': 205}
    ]
    
    # Test blink detection
    is_blinking, count = detector.detect_blink(left_eye, right_eye)
    print(f"Blinking: {is_blinking}, Count: {count}")
    
    # Test head movement
    direction, angle = detector.detect_head_movement(-20)
    print(f"Head direction: {direction}, Angle: {angle}")
