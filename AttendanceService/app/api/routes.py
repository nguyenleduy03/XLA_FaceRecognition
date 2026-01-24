"""
API Routes for Attendance Service
"""

from flask import Blueprint, request, jsonify, send_from_directory
from typing import List
import numpy as np
import os

from ..services.face_service import FaceRecognitionService
from ..services.employee_service import EmployeeService
from ..services.attendance_service import AttendanceService
from ..core.database import DatabaseManager
from ..utils.image_utils import decode_base64_image, decode_file_image, validate_image_format

# Create blueprint
api_bp = Blueprint('api', __name__)

# Global services (will be initialized in create_app)
db_manager = None
face_service = None
employee_service = None
attendance_service = None

def init_services():
    """Initialize services"""
    global db_manager, face_service, employee_service, attendance_service
    
    db_manager = DatabaseManager()
    face_service = FaceRecognitionService()
    employee_service = EmployeeService(db_manager, face_service)
    attendance_service = AttendanceService(db_manager, face_service)

@api_bp.route('/status', methods=['GET'])
def status():
    """Health check endpoint"""
    try:
        employees = employee_service.get_all_employees()
        employee_count = len(employees)
        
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
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@api_bp.route('/register', methods=['POST'])
def register_employee():
    """Register new employee with face images"""
    try:
        print(f"🔍 Request content type: {request.content_type}")
        print(f"🔍 Request method: {request.method}")
        
        # Handle FormData request with file uploads
        employee_data = {
            'employee_id': request.form.get('employee_id'),
            'name': request.form.get('name'),
            'department': request.form.get('department', ''),
            'position': request.form.get('position', ''),
            'email': request.form.get('email', ''),
            'phone': request.form.get('phone', '')
        }
        
        print(f"🔍 Employee data: {employee_data}")
        
        # Get image files
        images = []
        for key in request.files:
            if key.startswith('image'):
                file = request.files[key]
                print(f"🔍 Processing file: {key} - {file.filename}")
                
                # Validate file format
                if not validate_image_format(file.filename):
                    print(f"❌ Invalid file format: {file.filename}")
                    continue
                
                img = decode_file_image(file)
                if img is not None:
                    images.append(img)
                    print(f"✅ Image decoded successfully: {img.shape}")
                else:
                    print(f"❌ Failed to decode image: {file.filename}")
        
        # Validate required fields
        if not employee_data['employee_id'] or not employee_data['name']:
            return jsonify({
                'success': False,
                'message': 'employee_id and name are required'
            }), 400
        
        if len(images) == 0:
            return jsonify({
                'success': False,
                'message': 'At least one image is required'
            }), 400
        
        print(f"📝 Registering employee: {employee_data['name']} ({employee_data['employee_id']})")
        print(f"   Images: {len(images)}")
        
        # Register employee
        result = employee_service.register_employee(employee_data, images)
        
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

@api_bp.route('/recognize', methods=['POST'])
def recognize_face():
    """Recognize face in image"""
    try:
        # Get image from request
        image = None
        
        if 'frame' in request.files:
            image = decode_file_image(request.files['frame'])
        elif request.is_json:
            data = request.get_json()
            image = decode_base64_image(data.get('frame', ''))
        
        if image is None:
            return jsonify({
                'recognized': False,
                'message': 'No valid image provided'
            }), 400
        
        # Recognize face
        result = attendance_service.recognize_face(image)
        
        return jsonify(result), 200
        
    except Exception as e:
        print(f"❌ Recognition error: {e}")
        return jsonify({
            'recognized': False,
            'message': str(e)
        }), 500

@api_bp.route('/checkin', methods=['POST'])
def checkin():
    """Check-in attendance"""
    try:
        # Get image from request
        image = None
        
        if 'frame' in request.files:
            image = decode_file_image(request.files['frame'])
        elif request.is_json:
            data = request.get_json()
            image = decode_base64_image(data.get('frame', ''))
        
        if image is None:
            return jsonify({
                'success': False,
                'message': 'No valid image provided'
            }), 400
        
        # Process check-in
        result = attendance_service.checkin(image)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 400
        
    except Exception as e:
        print(f"❌ Check-in error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@api_bp.route('/checkout', methods=['POST'])
def checkout():
    """Check-out attendance"""
    try:
        # Get image from request
        image = None
        
        if 'frame' in request.files:
            image = decode_file_image(request.files['frame'])
        elif request.is_json:
            data = request.get_json()
            image = decode_base64_image(data.get('frame', ''))
        
        if image is None:
            return jsonify({
                'success': False,
                'message': 'No valid image provided'
            }), 400
        
        # Process check-out
        result = attendance_service.checkout(image)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify(result), 400
        
    except Exception as e:
        print(f"❌ Check-out error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@api_bp.route('/employees', methods=['GET'])
def get_employees():
    """Get all employees"""
    try:
        employees = employee_service.get_all_employees()
        
        # Convert to dict and add embedding count
        employees_data = []
        for emp in employees:
            emp_dict = emp.to_dict()
            emp_dict['embeddings_count'] = employee_service.count_embeddings(emp.id)
            employees_data.append(emp_dict)
        
        return jsonify({
            'success': True,
            'count': len(employees_data),
            'employees': employees_data
        }), 200
        
    except Exception as e:
        print(f"❌ Get employees error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@api_bp.route('/employee/<employee_id>', methods=['GET', 'DELETE'])
def employee_detail(employee_id):
    """Get or delete employee"""
    try:
        if request.method == 'GET':
            employee = employee_service.get_employee(employee_id)
            if employee:
                emp_dict = employee.to_dict()
                emp_dict['embeddings_count'] = employee_service.count_embeddings(employee_id)
                return jsonify(emp_dict), 200
            else:
                return jsonify({
                    'success': False,
                    'message': 'Employee not found'
                }), 404
        
        elif request.method == 'DELETE':
            success = employee_service.delete_employee(employee_id)
            if success:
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
        print(f"❌ Employee detail error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@api_bp.route('/attendance/history', methods=['GET'])
def attendance_history():
    """Get attendance history"""
    try:
        employee_id = request.args.get('employee_id')
        date = request.args.get('date')
        limit = int(request.args.get('limit', 100))
        
        history = attendance_service.get_attendance_history(employee_id, date, limit)
        
        return jsonify({
            'success': True,
            'count': len(history),
            'history': history
        }), 200
        
    except Exception as e:
        print(f"❌ History error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

@api_bp.route('/attendance/report', methods=['GET'])
def attendance_report():
    """Get daily attendance report"""
    try:
        date = request.args.get('date')  # Format: YYYY-MM-DD
        
        report_data = attendance_service.get_daily_report(date)
        
        return jsonify({
            'success': True,
            **report_data
        }), 200
        
    except Exception as e:
        print(f"❌ Report error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500

# Swagger Documentation Routes
@api_bp.route('/docs')
def swagger_ui():
    """Serve Swagger UI HTML"""
    return send_from_directory(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'swagger-ui.html')

@api_bp.route('/swagger.yaml')
def swagger_spec():
    """Serve Swagger YAML specification"""
    return send_from_directory(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'swagger.yaml')

@api_bp.route('/api-docs')
def api_docs_redirect():
    """Redirect to Swagger UI"""
    from flask import redirect
    return redirect('/docs')

# Test endpoint for debugging FormData
@api_bp.route('/test-formdata', methods=['POST'])
def test_formdata():
    """Test FormData handling"""
    try:
        print(f"🔍 Test - Content Type: {request.content_type}")
        print(f"🔍 Test - Form Data: {dict(request.form)}")
        print(f"🔍 Test - Files: {list(request.files.keys())}")
        
        return jsonify({
            'success': True,
            'content_type': request.content_type,
            'form_data': dict(request.form),
            'files': list(request.files.keys())
        }), 200
        
    except Exception as e:
        print(f"❌ Test error: {e}")
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500