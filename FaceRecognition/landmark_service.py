"""
Landmark Detection Service - Separate from main API
Uses MediaPipe Face Mesh for accurate 468-point detection
Runs on port 5002 to avoid dependency conflicts

NOTE: This service does NOT import TensorFlow to avoid conflicts
"""

import cv2
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

# Import MediaPipe directly (avoid TensorFlow imports)
try:
    import mediapipe as mp
    MEDIAPIPE_AVAILABLE = True
except ImportError:
    MEDIAPIPE_AVAILABLE = False
    print("WARNING: MediaPipe not available")


class MediaPipeLandmarkDetector:
    """
    MediaPipe Face Mesh detector for 468 accurate landmarks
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
        
        Purpose:
            - Locate facial components with high precision
            - Extract shape and geometric features
            - Support face alignment and pose estimation
        
        Academic Role:
            - Bridge between face detection and feature extraction
            - Enable geometric feature analysis
            - Support anti-spoofing through pose detection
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
        # Left eye contour
        LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        # Right eye contour
        RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        # Nose bridge and tip
        NOSE = [1, 2, 98, 327, 168, 6, 197, 195, 5, 4]
        # Mouth outer contour
        MOUTH = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95]
        
        landmark_data['left_eye'] = [all_landmarks[i] for i in LEFT_EYE]
        landmark_data['right_eye'] = [all_landmarks[i] for i in RIGHT_EYE]
        landmark_data['nose'] = [all_landmarks[i] for i in NOSE]
        landmark_data['mouth'] = [all_landmarks[i] for i in MOUTH]
        
        return landmark_data
    
    def calculate_face_orientation(self, landmarks):
        """Calculate face orientation (yaw, pitch, roll)"""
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


# Flask app
app = Flask(__name__)
CORS(app)

# Global detector instance
detector = MediaPipeLandmarkDetector()


@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'service': 'Landmark Detection Service',
        'method': 'MediaPipe Face Mesh',
        'landmarks': 468
    })


@app.route('/landmark', methods=['POST'])
def detect_landmarks():
    """
    Detect facial landmarks using MediaPipe Face Mesh
    
    Returns 468 accurate 3D landmarks grouped by facial features
    """
    try:
        # Get frame from request
        if 'frame' not in request.files:
            return jsonify({'error': 'No frame provided'}), 400
        
        frame_file = request.files['frame']
        
        # Convert to OpenCV image
        file_bytes = np.frombuffer(frame_file.read(), np.uint8)
        frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({'error': 'Invalid image'}), 400
        
        # Detect landmarks
        landmark_data = detector.detect_landmarks(frame)
        
        if not landmark_data['face_detected']:
            return jsonify({
                'face_detected': False,
                'landmarks': None,
                'metrics': None
            })
        
        # Calculate metrics
        all_landmarks = landmark_data['all_landmarks']
        
        metrics = {
            'eye_distance': detector.calculate_eye_distance(all_landmarks),
            'face_orientation': detector.calculate_face_orientation(all_landmarks)
        }
        
        # Prepare response
        response = {
            'face_detected': True,
            'landmarks': {
                'left_eye': landmark_data['left_eye'],
                'right_eye': landmark_data['right_eye'],
                'nose': landmark_data['nose'],
                'mouth': landmark_data['mouth']
            },
            'metrics': metrics
        }
        
        return jsonify(response)
        
    except Exception as e:
        print(f"Error in detect_landmarks: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("=" * 60)
    print("🎯 Landmark Detection Service Starting...")
    print("=" * 60)
    print("📍 Port: 5002")
    print("🔬 Method: MediaPipe Face Mesh")
    print("📊 Landmarks: 468 points")
    print("=" * 60)
    app.run(host='0.0.0.0', port=5002, debug=True)
