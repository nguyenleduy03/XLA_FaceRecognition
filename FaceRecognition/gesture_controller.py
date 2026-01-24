"""
Face Gesture Controller

Purpose:
    - Control applications using face gestures
    - Hands-free interaction
    - Accessibility support
    
Gestures:
    1. Blink (2x) - Trigger action
    2. Head turn left - Navigate left
    3. Head turn right - Navigate right
    4. Nod (pitch down-up) - Confirm
    5. Shake (yaw left-right-left) - Cancel
    6. Smile - Start/Happy action
    7. Mouth open - Stop/Pause action
    
Academic Context:
    - Human-Computer Interaction (HCI)
    - Gesture recognition
    - Accessibility technology
    - Computer vision applications
"""

import numpy as np
from collections import deque
from enum import Enum
import time


class Gesture(Enum):
    """Supported gestures"""
    NONE = "none"
    BLINK = "blink"
    HEAD_LEFT = "head_left"
    HEAD_RIGHT = "head_right"
    HEAD_NOD = "head_nod"
    HEAD_SHAKE = "head_shake"
    SMILE = "smile"
    MOUTH_OPEN = "mouth_open"
    EYEBROWS_RAISE = "eyebrows_raise"


class GestureController:
    """
    Face Gesture Recognition and Control
    
    Detects face gestures and triggers corresponding actions
    """
    
    def __init__(self):
        # Thresholds
        self.EAR_THRESHOLD = 0.21
        self.MAR_THRESHOLD = 0.5
        self.YAW_LEFT_THRESHOLD = -20
        self.YAW_RIGHT_THRESHOLD = 20
        self.PITCH_NOD_THRESHOLD = 15
        self.SMILE_THRESHOLD = 70.0
        
        # State tracking
        self.gesture_history = deque(maxlen=30)  # Last 30 frames (~3 seconds at 10 FPS)
        self.last_gesture = Gesture.NONE
        self.last_gesture_time = 0
        self.gesture_cooldown = 1.0  # 1 second between gestures
        
        # Gesture-specific state
        self.blink_counter = 0
        self.ear_history = deque(maxlen=5)
        self.yaw_history = deque(maxlen=10)
        self.pitch_history = deque(maxlen=10)
        
        # Action callbacks
        self.action_callbacks = {}
        
    def register_action(self, gesture, callback):
        """
        Register callback for a gesture
        
        Args:
            gesture: Gesture enum
            callback: Function to call when gesture detected
        """
        self.action_callbacks[gesture] = callback
        
    def detect_gesture(self, landmarks, metrics, emotion=None):
        """
        Detect gesture from current frame
        
        Args:
            landmarks: Face landmarks
            metrics: Face metrics (orientation, distances)
            emotion: Emotion scores (optional)
            
        Returns:
            Detected gesture or None
        """
        current_time = time.time()
        
        # Cooldown check
        if current_time - self.last_gesture_time < self.gesture_cooldown:
            return None
        
        detected_gesture = None
        
        # 1. Blink Detection
        if 'left_eye' in landmarks and 'right_eye' in landmarks:
            gesture = self._detect_blink(landmarks['left_eye'], landmarks['right_eye'])
            if gesture:
                detected_gesture = gesture
        
        # 2. Head Movement Detection
        if 'face_orientation' in metrics:
            yaw = metrics['face_orientation'].get('yaw', 0)
            pitch = metrics['face_orientation'].get('pitch', 0)
            
            # Head turn left/right
            head_gesture = self._detect_head_turn(yaw)
            if head_gesture:
                detected_gesture = head_gesture
            
            # Head nod
            nod_gesture = self._detect_head_nod(pitch)
            if nod_gesture:
                detected_gesture = nod_gesture
            
            # Head shake
            shake_gesture = self._detect_head_shake(yaw)
            if shake_gesture:
                detected_gesture = shake_gesture
        
        # 3. Mouth Open Detection
        if 'mouth' in landmarks:
            mouth_gesture = self._detect_mouth_open(landmarks['mouth'])
            if mouth_gesture:
                detected_gesture = mouth_gesture
        
        # 4. Smile Detection
        if emotion:
            smile_gesture = self._detect_smile(emotion)
            if smile_gesture:
                detected_gesture = smile_gesture
        
        # Execute action if gesture detected
        if detected_gesture:
            self.last_gesture = detected_gesture
            self.last_gesture_time = current_time
            self._execute_action(detected_gesture)
            
        return detected_gesture
    
    def _detect_blink(self, left_eye, right_eye):
        """Detect double blink"""
        # Calculate EAR
        left_ear = self._calculate_ear(left_eye)
        right_ear = self._calculate_ear(right_eye)
        avg_ear = (left_ear + right_ear) / 2.0
        
        self.ear_history.append(avg_ear)
        
        # Detect blink (transition from open to closed)
        if len(self.ear_history) >= 2:
            prev_ear = self.ear_history[-2]
            if prev_ear >= self.EAR_THRESHOLD and avg_ear < self.EAR_THRESHOLD:
                self.blink_counter += 1
                
                # Double blink detected
                if self.blink_counter >= 2:
                    self.blink_counter = 0
                    return Gesture.BLINK
        
        # Reset counter after 2 seconds
        if len(self.ear_history) >= 20 and all(ear >= self.EAR_THRESHOLD for ear in list(self.ear_history)[-10:]):
            self.blink_counter = 0
        
        return None
    
    def _detect_head_turn(self, yaw):
        """Detect head turn left/right"""
        if yaw < self.YAW_LEFT_THRESHOLD:
            return Gesture.HEAD_LEFT
        elif yaw > self.YAW_RIGHT_THRESHOLD:
            return Gesture.HEAD_RIGHT
        return None
    
    def _detect_head_nod(self, pitch):
        """Detect head nod (down then up)"""
        self.pitch_history.append(pitch)
        
        if len(self.pitch_history) < 10:
            return None
        
        # Look for pattern: neutral → down → up
        recent_pitches = list(self.pitch_history)[-10:]
        
        # Check if there's a dip (nod down then up)
        min_pitch = min(recent_pitches)
        max_pitch = max(recent_pitches)
        
        if max_pitch - min_pitch > self.PITCH_NOD_THRESHOLD:
            # Find if min comes before max (nod pattern)
            min_idx = recent_pitches.index(min_pitch)
            max_idx = recent_pitches.index(max_pitch)
            
            if min_idx < max_idx:
                self.pitch_history.clear()
                return Gesture.HEAD_NOD
        
        return None
    
    def _detect_head_shake(self, yaw):
        """Detect head shake (left-right-left or right-left-right)"""
        self.yaw_history.append(yaw)
        
        if len(self.yaw_history) < 10:
            return None
        
        # Look for pattern: left → center → right → center (or reverse)
        recent_yaws = list(self.yaw_history)[-10:]
        
        # Check for oscillation
        sign_changes = 0
        for i in range(1, len(recent_yaws)):
            if (recent_yaws[i-1] < 0 and recent_yaws[i] > 0) or \
               (recent_yaws[i-1] > 0 and recent_yaws[i] < 0):
                sign_changes += 1
        
        # At least 2 sign changes = shake
        if sign_changes >= 2:
            self.yaw_history.clear()
            return Gesture.HEAD_SHAKE
        
        return None
    
    def _detect_mouth_open(self, mouth_landmarks):
        """Detect mouth opening"""
        mar = self._calculate_mar(mouth_landmarks)
        
        if mar > self.MAR_THRESHOLD:
            return Gesture.MOUTH_OPEN
        
        return None
    
    def _detect_smile(self, emotion):
        """Detect smile"""
        if 'happy' in emotion and emotion['happy'] > self.SMILE_THRESHOLD:
            return Gesture.SMILE
        
        return None
    
    def _calculate_ear(self, eye_landmarks):
        """Calculate Eye Aspect Ratio"""
        if len(eye_landmarks) < 6:
            return 0.3
        
        A = self._euclidean_distance(eye_landmarks[1], eye_landmarks[5])
        B = self._euclidean_distance(eye_landmarks[2], eye_landmarks[4])
        C = self._euclidean_distance(eye_landmarks[0], eye_landmarks[3])
        
        ear = (A + B) / (2.0 * C + 1e-6)
        return ear
    
    def _calculate_mar(self, mouth_landmarks):
        """Calculate Mouth Aspect Ratio"""
        if len(mouth_landmarks) < 8:
            return 0.0
        
        vertical = self._euclidean_distance(mouth_landmarks[2], mouth_landmarks[8])
        horizontal = self._euclidean_distance(mouth_landmarks[0], mouth_landmarks[4])
        
        mar = vertical / (horizontal + 1e-6)
        return mar
    
    def _euclidean_distance(self, point1, point2):
        """Calculate distance between two points"""
        if isinstance(point1, dict):
            x1, y1 = point1['x'], point1['y']
            x2, y2 = point2['x'], point2['y']
        else:
            x1, y1 = point1
            x2, y2 = point2
        
        return np.sqrt((x2 - x1)**2 + (y2 - y1)**2)
    
    def _execute_action(self, gesture):
        """Execute registered action for gesture"""
        if gesture in self.action_callbacks:
            callback = self.action_callbacks[gesture]
            try:
                callback(gesture)
            except Exception as e:
                print(f"Error executing action for {gesture}: {e}")
    
    def reset(self):
        """Reset controller state"""
        self.gesture_history.clear()
        self.ear_history.clear()
        self.yaw_history.clear()
        self.pitch_history.clear()
        self.blink_counter = 0
        self.last_gesture = Gesture.NONE


# Example usage
if __name__ == '__main__':
    controller = GestureController()
    
    # Register actions
    def on_blink(gesture):
        print("📸 Action: Take screenshot!")
    
    def on_head_left(gesture):
        print("◀️ Action: Navigate left")
    
    def on_head_right(gesture):
        print("▶️ Action: Navigate right")
    
    def on_smile(gesture):
        print("😊 Action: Start analysis")
    
    def on_mouth_open(gesture):
        print("⏸️ Action: Pause")
    
    controller.register_action(Gesture.BLINK, on_blink)
    controller.register_action(Gesture.HEAD_LEFT, on_head_left)
    controller.register_action(Gesture.HEAD_RIGHT, on_head_right)
    controller.register_action(Gesture.SMILE, on_smile)
    controller.register_action(Gesture.MOUTH_OPEN, on_mouth_open)
    
    print("Gesture Controller initialized!")
    print("Registered gestures:")
    for gesture in controller.action_callbacks.keys():
        print(f"  - {gesture.value}")
