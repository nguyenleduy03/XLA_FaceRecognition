"""
Simple test script to check if the API is working
"""
import requests
import cv2
import json

def test_status():
    """Test the /status endpoint"""
    print("Testing /status endpoint...")
    try:
        response = requests.get('http://localhost:5001/status')
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error: {e}")
        return False

def test_analyze_with_webcam():
    """Test the /analyze endpoint with webcam"""
    print("\nTesting /analyze endpoint with webcam...")
    print("Press 'c' to capture and analyze, 'q' to quit")
    
    cap = cv2.VideoCapture(0)
    
    if not cap.isOpened():
        print("Error: Cannot open webcam")
        return False
    
    while True:
        ret, frame = cap.read()
        if not ret:
            print("Error: Cannot read frame")
            break
        
        cv2.imshow('Webcam - Press C to capture, Q to quit', frame)
        
        key = cv2.waitKey(1) & 0xFF
        
        if key == ord('c'):
            print("Capturing and analyzing...")
            
            # Encode frame as JPEG
            _, buffer = cv2.imencode('.jpg', frame)
            
            # Send to API
            try:
                files = {'frame': ('frame.jpg', buffer.tobytes(), 'image/jpeg')}
                response = requests.post('http://localhost:5001/analyze', files=files)
                
                print(f"Status Code: {response.status_code}")
                
                if response.status_code == 200:
                    result = response.json()
                    print("\n" + "="*50)
                    print("ANALYSIS RESULT:")
                    print("="*50)
                    print(json.dumps(result, indent=2))
                    print("="*50 + "\n")
                else:
                    print(f"Error: {response.text}")
                    
            except Exception as e:
                print(f"Error: {e}")
        
        elif key == ord('q'):
            break
    
    cap.release()
    cv2.destroyAllWindows()
    return True

if __name__ == '__main__':
    print("="*60)
    print("FACE RECOGNITION API TEST")
    print("="*60)
    
    # Test 1: Status endpoint
    if test_status():
        print("✅ Status endpoint working!")
    else:
        print("❌ Status endpoint failed!")
        exit(1)
    
    # Test 2: Analyze endpoint
    print("\nStarting webcam test...")
    test_analyze_with_webcam()
    
    print("\n" + "="*60)
    print("TEST COMPLETED")
    print("="*60)
