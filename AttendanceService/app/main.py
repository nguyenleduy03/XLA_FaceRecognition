"""
Main Application Factory
"""

from flask import Flask
from flask_cors import CORS
import os

from .api.routes import api_bp, init_services
from config.settings import API

def create_app():
    """Create Flask application"""
    
    # Create Flask app
    app = Flask(__name__)
    
    # Enable CORS
    CORS(app)
    
    # Disable automatic JSON parsing for multipart requests
    app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max file size
    
    # Initialize services
    init_services()
    
    # Register blueprints
    app.register_blueprint(api_bp)
    
    # Error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return {'error': 'Bad request', 'message': str(error)}, 400
    
    @app.errorhandler(404)
    def not_found(error):
        return {'error': 'Endpoint not found'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return {'error': 'Internal server error'}, 500
    
    return app

def run_app():
    """Run the application"""
    print("=" * 60)
    print("🎯 Attendance Service Starting...")
    print("=" * 60)
    print(f"📍 Port: {API['port']}")
    print("🔬 Features:")
    print("   - Face Registration")
    print("   - Face Recognition") 
    print("   - Attendance Management")
    print("=" * 60)
    
    app = create_app()
    
    print("\n✅ Attendance Service ready!")
    print(f"📡 Listening on http://{API['host']}:{API['port']}\n")
    
    app.run(
        host=API['host'],
        port=API['port'],
        debug=API['debug']
    )