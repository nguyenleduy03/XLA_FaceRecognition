"""
Attendance Service API
Port: 5003
Face Recognition + Attendance Management System
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from datetime import datetime
import base64

from database import AttendanceDB
from face_recognizer import FaceRecognizer

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Initialize database and recognizer
attendance_db = AttendanceDB()
face_recognizer = FaceRecognizer(attendance_db)

print("=" * 60)
print("🎯 Attendance Service Starting...")
print("=" * 60)
print("📍 Port: 5003")
print("🔬 Features:")
print("   - Face Registration")
print("   - Face Recognition")
print("   - Attendance Management")
print("=" * 60)


# ==================== HELPER FUNCTIONS ====================

def decode_image(image_data):
    """Decode base64 image to numpy array"""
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
        print(f"❌ Image decode error: {e}")
        return None

def decode_file_image(file):
    """Decode uploaded file to numpy array"""
    try:
        file_bytes = np.frombuffer(file.read(), np.uint8)
        img = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
        return img
    except Exception as e:
        print(f"❌ File decode error: {e}")
        return None


# ==================== API ENDPOINTS ====================

@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    employee_count = len(attendance_db.get_all_employees())
    
    return jsonify({
        'status': 'running',
        'service': 'Attendance Service',
        'port': 5003,
        'features': {
            'face_registration': 'available',
            'face_recognition': 'available',
            'attendance_logging': 'available'
        },
        'statistics': {
            'total_employees': employee_count
        }
    })


@app.route('/register', methods=['POST'])
def register_employee():
    """
    Register new employee with face images
    
    Request:
        - JSON with employee info and base64 images
        OR
        - FormData with employee info and image files
    """
    try:
        # Check if JSON or FormData
        if request.is_json:
            data = request.get_json()
            
            employee_id = data.get('employee_id')
            name = data.get('name')
            department = data.get('department', '')
            position = data.get('position', '')
            email = data.get('email', '')
            phone = data.get('phone', '')
            images_base64 = data.get('images', [])
            
            # Decode images
            images = []
            for img_data in images_base64:
                img = decode_image(img_data)
                if img is not None:
                    images.append(img)
        
        else:
            # FormData
            employee_id = request.form.get('employee_id')
            name = request.form.get('name')
            department = request.form.get('department', '')
            position = request.form.get('position', '')
            email = request.form.get('email', '')
            phone = request.form.get('phone', '')
            
            # Get image files
            images = []
            for key in request.files:
                if key.startswith('image'):
                    file = request.files[key]
                    img = decode_file_image(file)
                    if img is not None:
                        images.append(img)
        
        # Validate
        if not employee_id or not name:
            return jsonify({'error': 'employee_id and name are required'}), 400
        
        if len(images) == 0:
            return jsonify({'error': 'At least one image is required'}), 400
        
        print(f"📝 Registering employee: {name} ({employee_id})")
        print(f"   Images: {len(images)}")
        
        # Register
        result = face_recognizer.register_face(
            employee_id, name, department, images, position, email, phone
        )
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 400
            
    except Exception as e:
        print(f"❌ Registration error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


@app.route('/recognize', methods=['POST'])
def recognize_face():
    """
    Recognize face in image
    
    Request:
        - frame: image file or base64
    """
    try:
        # Get image
        if 'frame' in request.files:
            img = decode_file_image(request.files['frame'])
        elif request.is_json:
            data = request.get_json()
            img = decode_image(data.get('frame'))
        else:
            return jsonify({'error': 'No image provided'}), 400
        
        if img is None:
            return jsonify({'error': 'Invalid image'}), 400
        
        # Recognize
        result = face_recognizer.recognize_face(img)
        
        return jsonify(result), 200
        
    except Exception as e:
        print(f"❌ Recognition error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/checkin', methods=['POST'])
def checkin():
    """Check-in attendance"""
    try:
        # Get image
        if 'frame' in request.files:
            img = decode_file_image(request.files['frame'])
        else:
            return jsonify({'error': 'No image provided'}), 400
        
        if img is None:
            return jsonify({'error': 'Invalid image'}), 400
        
        # Recognize face
        result = face_recognizer.recognize_face(img)
        
        if not result['recognized']:
            return jsonify({
                'success': False,
                'message': result.get('message', 'Face not recognized')
            }), 400
        
        # Check if already checked in today
        today_logs = attendance_db.get_today_attendance(result['employee_id'])
        checkin_exists = any(log['type'] == 'checkin' for log in today_logs)
        
        if checkin_exists:
            return jsonify({
                'success': False,
                'message': f"{result['name']} đã chấm công vào rồi!",
                'employee': {
                    'id': result['employee_id'],
                    'name': result['name']
                }
            }), 400
        
        # Log check-in
        attendance_db.log_attendance(
            result['employee_id'],
            'checkin',
            result['similarity']
        )
        
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        return jsonify({
            'success': True,
            'employee': {
                'id': result['employee_id'],
                'name': result['name'],
                'department': result['department']
            },
            'timestamp': timestamp,
            'similarity': result['similarity'],
            'message': f"Chào {result['name']}! Chấm công thành công."
        }), 200
        
    except Exception as e:
        print(f"❌ Check-in error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/checkout', methods=['POST'])
def checkout():
    """Check-out attendance"""
    try:
        # Get image
        if 'frame' in request.files:
            img = decode_file_image(request.files['frame'])
        else:
            return jsonify({'error': 'No image provided'}), 400
        
        if img is None:
            return jsonify({'error': 'Invalid image'}), 400
        
        # Recognize face
        result = face_recognizer.recognize_face(img)
        
        if not result['recognized']:
            return jsonify({
                'success': False,
                'message': result.get('message', 'Face not recognized')
            }), 400
        
        # Check if checked in today
        today_logs = attendance_db.get_today_attendance(result['employee_id'])
        checkin_exists = any(log['type'] == 'checkin' for log in today_logs)
        checkout_exists = any(log['type'] == 'checkout' for log in today_logs)
        
        if not checkin_exists:
            return jsonify({
                'success': False,
                'message': f"{result['name']} chưa chấm công vào!",
                'employee': {
                    'id': result['employee_id'],
                    'name': result['name']
                }
            }), 400
        
        if checkout_exists:
            return jsonify({
                'success': False,
                'message': f"{result['name']} đã chấm công ra rồi!",
                'employee': {
                    'id': result['employee_id'],
                    'name': result['name']
                }
            }), 400
        
        # Log check-out
        attendance_db.log_attendance(
            result['employee_id'],
            'checkout',
            result['similarity']
        )
        
        timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        
        return jsonify({
            'success': True,
            'employee': {
                'id': result['employee_id'],
                'name': result['name'],
                'department': result['department']
            },
            'timestamp': timestamp,
            'similarity': result['similarity'],
            'message': f"Tạm biệt {result['name']}! Hẹn gặp lại."
        }), 200
        
    except Exception as e:
        print(f"❌ Check-out error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/employees', methods=['GET'])
def get_employees():
    """Get all employees"""
    try:
        employees = attendance_db.get_all_employees()
        
        # Add embedding count for each employee
        for emp in employees:
            emp['embeddings_count'] = attendance_db.count_embeddings(emp['id'])
        
        return jsonify({
            'success': True,
            'count': len(employees),
            'employees': employees
        }), 200
        
    except Exception as e:
        print(f"❌ Get employees error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/employee/<employee_id>', methods=['GET', 'DELETE'])
def employee_detail(employee_id):
    """Get or delete employee"""
    try:
        if request.method == 'GET':
            employee = attendance_db.get_employee(employee_id)
            if employee:
                employee['embeddings_count'] = attendance_db.count_embeddings(employee_id)
                return jsonify(employee), 200
            else:
                return jsonify({'error': 'Employee not found'}), 404
        
        elif request.method == 'DELETE':
            success = attendance_db.delete_employee(employee_id)
            if success:
                return jsonify({
                    'success': True,
                    'message': f'Employee {employee_id} deleted'
                }), 200
            else:
                return jsonify({'error': 'Employee not found'}), 404
                
    except Exception as e:
        print(f"❌ Employee detail error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/attendance/history', methods=['GET'])
def attendance_history():
    """Get attendance history"""
    try:
        employee_id = request.args.get('employee_id')
        date = request.args.get('date')
        limit = int(request.args.get('limit', 100))
        
        history = attendance_db.get_attendance_history(employee_id, date, limit)
        
        return jsonify({
            'success': True,
            'count': len(history),
            'history': history
        }), 200
        
    except Exception as e:
        print(f"❌ History error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/attendance/report', methods=['GET'])
def attendance_report():
    """Get daily attendance report"""
    try:
        date = request.args.get('date')  # Format: YYYY-MM-DD
        
        report = attendance_db.get_daily_report(date)
        
        # Calculate statistics
        total = len(report)
        present = sum(1 for r in report if r['status'] == 'present')
        absent = total - present
        
        return jsonify({
            'success': True,
            'date': date or datetime.now().strftime('%Y-%m-%d'),
            'statistics': {
                'total': total,
                'present': present,
                'absent': absent,
                'attendance_rate': round(present / total * 100, 2) if total > 0 else 0
            },
            'report': report
        }), 200
        
    except Exception as e:
        print(f"❌ Report error: {e}")
        return jsonify({'error': str(e)}), 500


# ==================== RUN SERVER ====================

if __name__ == '__main__':
    print("\n✅ Attendance Service ready!")
    print("📡 Listening on http://0.0.0.0:5003\n")
    app.run(host='0.0.0.0', port=5003, debug=True)
