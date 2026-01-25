"""
Enhanced Attendance Service API with Ensemble Face Recognition
Port: 5004
Advanced Face Recognition + Attendance Management System
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from datetime import datetime
import base64
import time

from database import AttendanceDB
from ensemble_face_recognizer import EnsembleFaceRecognizer

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Initialize database and ensemble recognizer
attendance_db = AttendanceDB()
ensemble_recognizer = EnsembleFaceRecognizer(attendance_db)

print("=" * 70)
print("🚀 ENHANCED Attendance Service Starting...")
print("=" * 70)
print("📍 Port: 5004")
print("🔬 Features:")
print("   - Ensemble Face Recognition (4 models)")
print("   - Advanced Anti-Spoofing")
print("   - Weighted Voting System")
print("   - Performance Analytics")
print("   - Attendance Management")
print("=" * 70)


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

def validate_request_data(data, required_fields):
    """Validate request data has required fields"""
    missing = [field for field in required_fields if field not in data]
    if missing:
        return False, f"Missing required fields: {missing}"
    return True, ""


# ==================== API ENDPOINTS ====================

@app.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    try:
        # Get performance stats
        stats = ensemble_recognizer.get_performance_stats()
        
        # Get database stats
        employees = attendance_db.get_all_employees()
        
        return jsonify({
            'status': 'running',
            'service': 'Enhanced Attendance Service',
            'port': 5004,
            'timestamp': datetime.now().isoformat(),
            'features': [
                'Ensemble Face Recognition',
                'Multi-Model Voting',
                'Performance Analytics',
                'Attendance Management'
            ],
            'statistics': {
                'total_employees': len(employees),
                'model_performance': stats,
                'database_path': attendance_db.db_path
            }
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500


@app.route('/ensemble/register', methods=['POST'])
def ensemble_register():
    """Register employee with ensemble face recognition"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required = ['employee_id', 'name', 'department', 'images']
        valid, error_msg = validate_request_data(data, required)
        if not valid:
            return jsonify({'success': False, 'message': error_msg}), 400
        
        # Decode images
        images = []
        for i, img_data in enumerate(data['images']):
            img = decode_image(img_data)
            if img is not None:
                images.append(img)
            else:
                print(f"❌ Failed to decode image {i+1}")
        
        if len(images) == 0:
            return jsonify({
                'success': False,
                'message': 'No valid images provided'
            }), 400
        
        print(f"\n📝 Registering employee: {data['name']}")
        print(f"   ID: {data['employee_id']}")
        print(f"   Department: {data['department']}")
        print(f"   Images: {len(images)}")
        
        # Register with ensemble recognizer
        result = ensemble_recognizer.register_face(
            employee_id=data['employee_id'],
            name=data['name'],
            department=data['department'],
            images=images,
            position=data.get('position', ''),
            email=data.get('email', ''),
            phone=data.get('phone', '')
        )
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 400
            
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@app.route('/ensemble/recognize', methods=['POST'])
def ensemble_recognize():
    """Recognize face using ensemble method"""
    try:
        data = request.get_json()
        
        if 'image' not in data:
            return jsonify({
                'recognized': False,
                'message': 'No image provided'
            }), 400
        
        # Decode image
        img = decode_image(data['image'])
        if img is None:
            return jsonify({
                'recognized': False,
                'message': 'Invalid image format'
            }), 400
        
        print(f"\n🔍 Processing recognition request...")
        start_time = time.time()
        
        # Recognize using ensemble
        result = ensemble_recognizer.recognize_face(img)
        
        processing_time = time.time() - start_time
        result['processing_time'] = round(processing_time, 2)
        
        print(f"⏱️  Total processing time: {processing_time:.2f}s")
        
        return jsonify(result), 200
        
    except Exception as e:
        print(f"❌ Recognition error: {e}")
        return jsonify({
            'recognized': False,
            'message': str(e)
        }), 500


@app.route('/ensemble/checkin', methods=['POST'])
def ensemble_checkin():
    """Check-in using ensemble recognition"""
    try:
        data = request.get_json()
        
        if 'image' not in data:
            return jsonify({
                'success': False,
                'message': 'No image provided'
            }), 400
        
        # Decode image
        img = decode_image(data['image'])
        if img is None:
            return jsonify({
                'success': False,
                'message': 'Invalid image format'
            }), 400
        
        print(f"\n⏰ Processing check-in request...")
        
        # Recognize face
        recognition_result = ensemble_recognizer.recognize_face(img)
        
        if not recognition_result['recognized']:
            return jsonify({
                'success': False,
                'message': 'Face not recognized',
                'recognition_details': recognition_result
            }), 400
        
        employee_id = recognition_result['employee_id']
        confidence = recognition_result['confidence_score']
        
        # Check if already checked in today
        today_logs = attendance_db.get_today_attendance(employee_id)
        checkin_logs = [log for log in today_logs if log['type'] == 'checkin']
        
        if checkin_logs:
            return jsonify({
                'success': False,
                'message': f"Already checked in today at {checkin_logs[0]['timestamp']}",
                'recognition_details': recognition_result
            }), 400
        
        # Log check-in
        log_id = attendance_db.log_attendance(employee_id, 'checkin', confidence)
        
        print(f"✅ Check-in successful for {recognition_result['name']}")
        
        return jsonify({
            'success': True,
            'message': f"Check-in successful for {recognition_result['name']}",
            'log_id': log_id,
            'timestamp': datetime.now().isoformat(),
            'recognition_details': recognition_result
        }), 200
        
    except Exception as e:
        print(f"❌ Check-in error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@app.route('/ensemble/checkout', methods=['POST'])
def ensemble_checkout():
    """Check-out using ensemble recognition"""
    try:
        data = request.get_json()
        
        if 'image' not in data:
            return jsonify({
                'success': False,
                'message': 'No image provided'
            }), 400
        
        # Decode image
        img = decode_image(data['image'])
        if img is None:
            return jsonify({
                'success': False,
                'message': 'Invalid image format'
            }), 400
        
        print(f"\n⏰ Processing check-out request...")
        
        # Recognize face
        recognition_result = ensemble_recognizer.recognize_face(img)
        
        if not recognition_result['recognized']:
            return jsonify({
                'success': False,
                'message': 'Face not recognized',
                'recognition_details': recognition_result
            }), 400
        
        employee_id = recognition_result['employee_id']
        confidence = recognition_result['confidence_score']
        
        # Check if checked in today
        today_logs = attendance_db.get_today_attendance(employee_id)
        checkin_logs = [log for log in today_logs if log['type'] == 'checkin']
        checkout_logs = [log for log in today_logs if log['type'] == 'checkout']
        
        if not checkin_logs:
            return jsonify({
                'success': False,
                'message': 'Must check-in first',
                'recognition_details': recognition_result
            }), 400
        
        if checkout_logs:
            return jsonify({
                'success': False,
                'message': f"Already checked out today at {checkout_logs[0]['timestamp']}",
                'recognition_details': recognition_result
            }), 400
        
        # Log check-out
        log_id = attendance_db.log_attendance(employee_id, 'checkout', confidence)
        
        print(f"✅ Check-out successful for {recognition_result['name']}")
        
        return jsonify({
            'success': True,
            'message': f"Check-out successful for {recognition_result['name']}",
            'log_id': log_id,
            'timestamp': datetime.now().isoformat(),
            'recognition_details': recognition_result
        }), 200
        
    except Exception as e:
        print(f"❌ Check-out error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@app.route('/ensemble/performance', methods=['GET'])
def get_performance():
    """Get ensemble performance statistics"""
    try:
        stats = ensemble_recognizer.get_performance_stats()
        
        # Add database statistics
        employees = attendance_db.get_all_employees()
        total_embeddings = 0
        
        for emp in employees:
            counts = attendance_db.count_ensemble_embeddings(emp['id'])
            total_embeddings += sum(counts.values())
        
        stats['database_stats'] = {
            'total_employees': len(employees),
            'total_embeddings': total_embeddings,
            'avg_embeddings_per_employee': round(total_embeddings / len(employees), 2) if employees else 0
        }
        
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({
            'error': str(e)
        }), 500


@app.route('/ensemble/update_weights', methods=['POST'])
def update_model_weights():
    """Update model weights based on performance"""
    try:
        data = request.get_json()
        performance_based = data.get('performance_based', True)
        
        ensemble_recognizer.update_model_weights(performance_based)
        
        # Get updated stats
        stats = ensemble_recognizer.get_performance_stats()
        
        return jsonify({
            'success': True,
            'message': 'Model weights updated',
            'updated_weights': {
                model: config['weight'] 
                for model, config in ensemble_recognizer.models_config.items()
            },
            'performance_stats': stats
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


# ==================== LEGACY ENDPOINTS (for compatibility) ====================

@app.route('/employees', methods=['GET'])
def get_employees():
    """Get all employees"""
    try:
        employees = attendance_db.get_all_employees()
        
        # Add embedding counts
        for emp in employees:
            counts = attendance_db.count_ensemble_embeddings(emp['id'])
            emp['ensemble_embeddings'] = counts
            emp['total_embeddings'] = sum(counts.values())
        
        return jsonify({
            'employees': employees,
            'total': len(employees)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/employee/<employee_id>', methods=['GET'])
def get_employee(employee_id):
    """Get specific employee"""
    try:
        employee = attendance_db.get_employee(employee_id)
        if not employee:
            return jsonify({'error': 'Employee not found'}), 404
        
        # Add embedding counts
        counts = attendance_db.count_ensemble_embeddings(employee_id)
        employee['ensemble_embeddings'] = counts
        employee['total_embeddings'] = sum(counts.values())
        
        return jsonify(employee), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/employee/<employee_id>', methods=['DELETE'])
def delete_employee(employee_id):
    """Delete employee"""
    try:
        success = attendance_db.delete_employee(employee_id)
        if success:
            # Also delete ensemble embeddings
            attendance_db.delete_ensemble_embeddings(employee_id)
            return jsonify({
                'success': True,
                'message': f'Employee {employee_id} deleted'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Employee not found'
            }), 404
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@app.route('/attendance/history', methods=['GET'])
def get_attendance_history():
    """Get attendance history"""
    try:
        employee_id = request.args.get('employee_id')
        date = request.args.get('date')
        limit = int(request.args.get('limit', 100))
        
        history = attendance_db.get_attendance_history(employee_id, date, limit)
        
        return jsonify({
            'history': history,
            'total': len(history)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/attendance/report', methods=['GET'])
def get_daily_report():
    """Get daily attendance report"""
    try:
        date = request.args.get('date')  # YYYY-MM-DD format
        report = attendance_db.get_daily_report(date)
        
        return jsonify({
            'date': date or datetime.now().strftime('%Y-%m-%d'),
            'report': report,
            'total_employees': len(report),
            'present_count': len([r for r in report if r['status'] == 'present']),
            'absent_count': len([r for r in report if r['status'] == 'absent'])
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ==================== ERROR HANDLERS ====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Endpoint not found',
        'available_endpoints': [
            '/status',
            '/ensemble/register',
            '/ensemble/recognize', 
            '/ensemble/checkin',
            '/ensemble/checkout',
            '/ensemble/performance',
            '/employees',
            '/attendance/history',
            '/attendance/report'
        ]
    }), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'error': 'Internal server error',
        'message': str(error)
    }), 500


# ==================== MAIN ====================

if __name__ == '__main__':
    print("\n🚀 Starting Enhanced Attendance Service...")
    print("📍 Access at: http://localhost:5004")
    print("📊 Status endpoint: http://localhost:5004/status")
    print("📈 Performance endpoint: http://localhost:5004/ensemble/performance")
    print("\n" + "="*70)
    
    app.run(
        host='0.0.0.0',
        port=5004,
        debug=True,
        threaded=True
    )