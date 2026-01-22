import cv2
import numpy as np
from deepface import DeepFace
from test import test  
from flask import Flask, request, jsonify
from flask_cors import CORS
import json  

def verification(video, img):
    cap = cv2.VideoCapture(video)
    reference_img = img
    counter = 0

    face_match = False
    verifylog = False

    while counter<300:
        ret, frame = cap.read()

        if ret:
            if counter % 30 == 0:
                label = test(image=frame, model_dir='resources/anti_spoof_models', device_id=0)
                if int(label)==1:
                    try:
                        verifylog = DeepFace.verify(frame, reference_img)
                        face_match = verifylog["verified"]
                    except ValueError:
                        face_match = False

            counter = counter + 1

            if face_match:
                break
            cv2.imshow("video", frame)

        key = cv2.waitKey(1)
        if key == ord("q"):
            break

    timed_out = (counter >= 299)
    
    # Data to be written
    dictionary = {
        "verified": str(face_match),
        "timed_out": str(timed_out)
    }

    json_object = json.dumps(dictionary, indent=4)
    with open("outcome.json", "w") as outfile:
        outfile.write(json_object)
    if verifylog:
        with open("log.log", "w") as logfile:
            logfile.write(str(verifylog))
    
    return dictionary, verifylog


app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    return jsonify({
        'status': 'running',
        'message': 'Face Recognition API is active'
    })

@app.route('/analyze', methods=['POST'])
def analyze_frame():
    """Analyze a single frame from webcam"""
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
        
        # Step 1: Anti-spoofing detection
        try:
            label, confidence = test(image=frame, model_dir='resources/anti_spoof_models', device_id=0)
            is_real = int(label) == 1
        except Exception as e:
            print(f"Anti-spoofing error: {e}")
            is_real = False
            confidence = 0.0
        
        result = {
            'anti_spoof': {
                'label': 'REAL' if is_real else 'FAKE',
                'confidence': float(confidence)
            },
            'analysis': None
        }
        
        # Step 2: Face analysis (only if REAL)
        if is_real:
            try:
                analysis = DeepFace.analyze(
                    frame, 
                    actions=['emotion', 'age', 'gender', 'race'],
                    enforce_detection=False,
                    silent=True
                )
                
                if len(analysis) > 0:
                    # Convert numpy types to Python types
                    analysis_data = analysis[0]
                    
                    # Convert emotion dict
                    emotion_dict = {}
                    for emotion, score in analysis_data['emotion'].items():
                        emotion_dict[emotion] = float(score)
                    
                    # Convert gender dict
                    gender_dict = {}
                    for gender, score in analysis_data['gender'].items():
                        gender_dict[gender] = float(score)
                    
                    # Convert race dict
                    race_dict = {}
                    for race, score in analysis_data['race'].items():
                        race_dict[race] = float(score)
                    
                    result['analysis'] = {
                        'emotion': emotion_dict,
                        'dominant_emotion': str(analysis_data['dominant_emotion']),
                        'age': int(analysis_data['age']),
                        'gender': gender_dict,
                        'dominant_gender': str(analysis_data['dominant_gender']),
                        'race': race_dict,
                        'dominant_race': str(analysis_data['dominant_race'])
                    }
                    
            except Exception as e:
                print(f"DeepFace analysis error: {e}")
                result['analysis'] = None
        
        return jsonify(result)
        
    except Exception as e:
        print(f"Error in analyze_frame: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/face_match', methods=['POST'])
def face_match():
    if request.method == 'POST':
        # check if the post request has the file part
        if ('video' in request.files) and ('img' in request.files):        
            video = request.files.get('video')
            img = request.files.get('img') 

            outcome, verifylog = verification(video, img)  

            outcomeJson = json.dumps(outcome)
            logJson = json.dumps(verifylog)

            return outcomeJson, logJson       
    
app.run(host='0.0.0.0', port='5001', debug=True)
