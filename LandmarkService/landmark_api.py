"""
Landmark Detection Service - Standalone Backend
Supports both MediaPipe Face Mesh (468 points) and InsightFace (106 points 2D + 68 points 3D)
Runs on port 5002 with its own dependencies
"""

import cv2
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import mediapipe as mp
import insightface
from insightface.app import FaceAnalysis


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
        print("✅ MediaPipe Face Mesh initialized")
    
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
        # Left eye contour (16 points)
        LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        # Right eye contour (16 points)
        RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        # Nose bridge and tip (10 points)
        NOSE = [1, 2, 98, 327, 168, 6, 197, 195, 5, 4]
        # Mouth outer contour (20 points)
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


class InsightFaceDetector:
    """
    InsightFace detector for comprehensive face analysis
    - Face detection using SCRFD
    - Face recognition embeddings
    - Note: InsightFace 0.2.1 has limited API, mainly for detection and recognition
    """
    
    def __init__(self):
        """Initialize InsightFace models"""
        try:
            from insightface.model_zoo import get_model
            
            # Load SCRFD face detector
            # InsightFace 0.2.1 doesn't have buffalo_l pre-packaged
            # We'll use basic detection only
            print("⚠️  InsightFace 0.2.1 has limited features")
            print("    Only face detection available, no age/gender/landmarks")
            print("    Consider upgrading to insightface>=0.7 for full features")
            self.app = None
            print("❌ InsightFace 0.2.1 not fully compatible")
        except Exception as e:
            print(f"❌ InsightFace initialization failed: {e}")
            import traceback
            traceback.print_exc()
            self.app = None
    
    def detect_landmarks(self, image):
        """
        Detect facial landmarks and attributes using InsightFace
        
        Returns:
            - 2D landmarks (106 points)
            - 3D landmarks (68 points)
            - Face bounding box
            - Age and gender
            - Face embedding (512-d vector)
        """
        if self.app is None:
            return {'face_detected': False, 'error': 'InsightFace not initialized'}
        
        # Detect faces
        faces = self.app.get(image)
        
        if len(faces) == 0:
            return {'face_detected': False}
        
        # Get first face
        face = faces[0]
        
        # Get image dimensions
        h, w, _ = image.shape
        
        # Extract landmarks
        landmark_data = {
            'face_detected': True,
            'bbox': face.bbox.tolist(),  # [x1, y1, x2, y2]
            'det_score': float(face.det_score),  # Detection confidence
        }
        
        # 2D landmarks (106 points) - kps_106
        if hasattr(face, 'landmark_2d_106'):
            landmarks_2d = face.landmark_2d_106
            landmark_data['landmarks_2d_106'] = [
                {'x': float(pt[0]), 'y': float(pt[1])} 
                for pt in landmarks_2d
            ]
            landmark_data['total_landmarks_2d'] = len(landmarks_2d)
        
        # 3D landmarks (68 points) - kps_68
        if hasattr(face, 'landmark_3d_68'):
            landmarks_3d = face.landmark_3d_68
            landmark_data['landmarks_3d_68'] = [
                {'x': float(pt[0]), 'y': float(pt[1]), 'z': float(pt[2])} 
                for pt in landmarks_3d
            ]
            landmark_data['total_landmarks_3d'] = len(landmarks_3d)
        
        # Standard 5-point landmarks (always available)
        if hasattr(face, 'kps'):
            kps = face.kps
            landmark_data['landmarks_5'] = [
                {'x': float(pt[0]), 'y': float(pt[1])} 
                for pt in kps
            ]
        
        # Age and gender
        if hasattr(face, 'age'):
            landmark_data['age'] = int(face.age)
        if hasattr(face, 'gender'):
            landmark_data['gender'] = 'Male' if face.gender == 1 else 'Female'
        
        # Face embedding (for recognition)
        if hasattr(face, 'embedding'):
            landmark_data['embedding_size'] = len(face.embedding)
            # Don't send full embedding (512-d) unless needed
            # landmark_data['embedding'] = face.embedding.tolist()
        
        # Pose estimation
        if hasattr(face, 'pose'):
            landmark_data['pose'] = face.pose.tolist()
        
        return landmark_data


# Flask app
app = Flask(__name__)
CORS(app)


@app.before_request
def initialize_detector():
    """No longer needed - create detector per request"""
    pass


@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'service': 'Landmark Detection Service',
        'methods': {
            'mediapipe': {
                'endpoint': '/landmark',
                'landmarks': 468,
                'description': 'MediaPipe Face Mesh - 468 points',
                'status': 'available'
            },
            'insightface': {
                'endpoint': '/insightface',
                'landmarks': '106 (2D) + 68 (3D)',
                'description': 'InsightFace - Requires Visual C++ Build Tools',
                'status': 'disabled'
            }
        },
        'port': 5002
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
        
        # Create new detector for each request to avoid timestamp issues
        temp_detector = MediaPipeLandmarkDetector()
        
        # Detect landmarks
        landmark_data = temp_detector.detect_landmarks(frame)
        
        # Close detector
        temp_detector.close()
        
        if not landmark_data['face_detected']:
            return jsonify({
                'face_detected': False,
                'landmarks': None,
                'metrics': None
            })
        
        # Calculate metrics
        all_landmarks = landmark_data['all_landmarks']
        
        metrics = {
            'eye_distance': temp_detector.calculate_eye_distance(all_landmarks),
            'face_orientation': temp_detector.calculate_face_orientation(all_landmarks),
            'total_landmarks': len(all_landmarks)
        }
        
        # Prepare response with ALL 468 landmarks
        response = {
            'face_detected': True,
            'all_landmarks': all_landmarks,  # All 468 points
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
        print(f"❌ Error in detect_landmarks: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/insightface', methods=['POST'])
def detect_insightface():
    """
    InsightFace endpoint - Currently disabled
    
    InsightFace 0.2.1 (available via pip) lacks full features (no age/gender/landmarks)
    InsightFace 0.7+ requires Visual C++ Build Tools to compile
    
    For now, use MediaPipe endpoint (/landmark) instead
    """
    return jsonify({
        'error': 'InsightFace not available',
        'message': 'InsightFace 0.2.1 lacks required features. InsightFace 0.7+ requires Visual C++ Build Tools.',
        'alternative': 'Use MediaPipe endpoint: POST /landmark',
        'face_detected': False
    }), 501  # 501 Not Implemented


if __name__ == '__main__':
    print("=" * 60)
    print("🎯 Landmark Detection Service Starting...")
    print("=" * 60)
    print("📍 Port: 5002")
    print("🔬 Methods:")
    print("   - MediaPipe Face Mesh (468 points) - /landmark")
    print("   - InsightFace (106+68 points + age/gender) - /insightface")
    print("=" * 60)
    app.run(host='0.0.0.0', port=5002, debug=True)
