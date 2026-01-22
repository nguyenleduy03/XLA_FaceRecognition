"""
Simple test without webcam - just check if API is running
"""
import requests

print("Testing Face Recognition API...")
print("-" * 50)

try:
    # Test status endpoint
    response = requests.get('http://localhost:5001/status', timeout=5)
    
    if response.status_code == 200:
        print("✅ Backend is running!")
        print(f"Response: {response.json()}")
    else:
        print(f"❌ Backend returned status code: {response.status_code}")
        
except requests.exceptions.ConnectionError:
    print("❌ Cannot connect to backend!")
    print("Make sure the backend is running on http://localhost:5001")
except Exception as e:
    print(f"❌ Error: {e}")

print("-" * 50)
