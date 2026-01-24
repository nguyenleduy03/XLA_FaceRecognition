# 📁 AttendanceService - Cấu trúc thư mục

## 🏗️ Cấu trúc tổng quan

```
AttendanceService/
├── 📁 app/                          # Application package
│   ├── 📁 api/                      # API layer
│   │   ├── __init__.py
│   │   └── routes.py                # API endpoints & request handling
│   │
│   ├── 📁 core/                     # Core components
│   │   ├── __init__.py
│   │   └── database.py              # Database manager
│   │
│   ├── 📁 models/                   # Data models
│   │   ├── __init__.py
│   │   └── employee.py              # Employee & AttendanceLog models
│   │
│   ├── 📁 services/                 # Business logic
│   │   ├── __init__.py
│   │   ├── face_service.py          # Face recognition logic
│   │   ├── employee_service.py      # Employee management
│   │   └── attendance_service.py    # Attendance management
│   │
│   ├── 📁 utils/                    # Utility functions
│   │   ├── __init__.py
│   │   └── image_utils.py           # Image processing utilities
│   │
│   ├── __init__.py
│   └── main.py                      # Application factory
│
├── 📁 config/                       # Configuration
│   ├── __init__.py
│   └── settings.py                  # Application settings
│
├── 📁 tests/                        # Test suite
│   ├── __init__.py
│   ├── test_face_service.py         # Unit tests for face service
│   └── test_api.py                  # Integration tests for API
│
├── 📁 data/                         # Data storage (auto-created)
│   ├── attendance.db                # SQLite database
│   ├── backups/                     # Database backups
│   └── uploads/                     # Uploaded images
│
├── 📁 logs/                         # Log files (auto-created)
│   └── attendance.log               # Application logs
│
├── 📁 venv/                         # Virtual environment
│
├── 📄 run.py                        # Entry point
├── 📄 requirements.txt              # Python dependencies
├── 📄 start.bat                     # Start script (simple)
├── 📄 start_venv.bat               # Start script (with venv)
├── 📄 .gitignore                   # Git ignore rules
├── 📄 README.md                    # Main documentation
├── 📄 INSTALL.md                   # Installation guide
├── 📄 API_DOCUMENTATION.md         # API reference
├── 📄 ARCHITECTURE.md              # Architecture design
└── 📄 STRUCTURE.md                 # This file
```

---

## 🎯 Kiến trúc MVC

### **Model Layer** (`app/models/`)
- `employee.py`: Data models (Employee, AttendanceLog)
- Định nghĩa cấu trúc dữ liệu
- Validation và serialization

### **View Layer** (`app/api/`)
- `routes.py`: API endpoints
- Request/Response handling
- Input validation
- Error handling

### **Controller Layer** (`app/services/`)
- `face_service.py`: Face recognition logic
- `employee_service.py`: Employee business logic
- `attendance_service.py`: Attendance business logic
- Xử lý business rules

### **Core Layer** (`app/core/`)
- `database.py`: Database operations
- Connection management
- Query execution

### **Utils Layer** (`app/utils/`)
- `image_utils.py`: Image processing
- Helper functions
- Utility classes

---

## 📊 Data Flow

```
Request → API Layer → Service Layer → Core Layer → Database
   ↓         ↓           ↓             ↓           ↓
routes.py → services/ → database.py → SQLite → Response
```

### **Ví dụ: Register Employee**

```
1. POST /register
   ↓
2. routes.py: register_employee()
   ├─ Validate input
   ├─ Decode images
   └─ Call employee_service
   ↓
3. employee_service.py: register_employee()
   ├─ Create Employee model
   ├─ Call face_service.extract_embedding()
   └─ Call database operations
   ↓
4. database.py: add_employee(), add_embedding()
   ├─ SQL INSERT operations
   └─ Commit transaction
   ↓
5. Return success response
```

---

## 🔧 Dependency Injection

### **Service Dependencies**
```python
# In app/main.py
db_manager = DatabaseManager()
face_service = FaceRecognitionService()
employee_service = EmployeeService(db_manager, face_service)
attendance_service = AttendanceService(db_manager, face_service)
```

### **Benefits**
- ✅ Loose coupling
- ✅ Easy testing (mock dependencies)
- ✅ Single responsibility
- ✅ Dependency inversion

---

## 🧪 Testing Strategy

### **Unit Tests** (`tests/test_face_service.py`)
- Test individual functions
- Mock external dependencies
- Fast execution

### **Integration Tests** (`tests/test_api.py`)
- Test API endpoints
- Test database operations
- Real HTTP requests

### **Run Tests**
```bash
# Unit tests
python -m pytest tests/test_face_service.py

# Integration tests  
python -m pytest tests/test_api.py

# All tests
python -m pytest tests/
```

---

## 📝 Configuration Management

### **Settings** (`config/settings.py`)
```python
DATABASE = {
    'path': 'data/attendance.db',
    'backup_path': 'data/backups'
}

FACE_RECOGNITION = {
    'model_name': 'Facenet512',
    'threshold': 0.6
}

API = {
    'host': '0.0.0.0',
    'port': 5003
}
```

### **Environment Variables**
```bash
# Optional overrides
export ATTENDANCE_DB_PATH=/custom/path/attendance.db
export ATTENDANCE_API_PORT=5004
export ATTENDANCE_THRESHOLD=0.7
```

---

## 🚀 Deployment

### **Development**
```bash
python run.py
```

### **Production**
```bash
# Using Gunicorn
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5003 app.main:create_app()

# Using Docker
docker build -t attendance-service .
docker run -p 5003:5003 attendance-service
```

---

## 📊 Database Schema

### **Tables**
```sql
employees (
    id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50),
    position VARCHAR(50),
    email VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP,
    status VARCHAR(20)
)

face_embeddings (
    id INTEGER PRIMARY KEY,
    employee_id VARCHAR(20),
    embedding BLOB,
    created_at TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
)

attendance_logs (
    id INTEGER PRIMARY KEY,
    employee_id VARCHAR(20),
    type VARCHAR(10),
    timestamp TIMESTAMP,
    similarity FLOAT,
    FOREIGN KEY (employee_id) REFERENCES employees(id)
)
```

### **Indexes**
```sql
CREATE INDEX idx_employee_id ON face_embeddings(employee_id);
CREATE INDEX idx_attendance_date ON attendance_logs(DATE(timestamp));
CREATE INDEX idx_attendance_employee ON attendance_logs(employee_id);
```

---

## 🔒 Security Considerations

### **Input Validation**
- Image format validation
- File size limits
- SQL injection prevention
- XSS protection

### **Data Privacy**
- Store embeddings, not raw images
- Soft delete for employees
- Audit logs for sensitive operations

### **API Security**
- CORS configuration
- Rate limiting (future)
- Authentication (future)
- HTTPS in production

---

## 📈 Performance Optimization

### **Database**
- Proper indexing
- Connection pooling
- Query optimization

### **Face Recognition**
- Embedding caching
- Batch processing
- GPU acceleration (optional)

### **API**
- Response compression
- Async processing (future)
- Load balancing (future)

---

## 🔄 Extensibility

### **Adding New Features**
1. Create new service in `app/services/`
2. Add API endpoints in `app/api/routes.py`
3. Update models if needed
4. Add tests

### **Example: Adding Liveness Detection**
```python
# app/services/liveness_service.py
class LivenessService:
    def detect_liveness(self, image):
        # Implementation
        pass

# app/api/routes.py
@api_bp.route('/liveness', methods=['POST'])
def check_liveness():
    # Implementation
    pass
```

---

## 📚 Best Practices

### **Code Organization**
- ✅ Single responsibility principle
- ✅ Dependency injection
- ✅ Clear separation of concerns
- ✅ Consistent naming conventions

### **Error Handling**
- ✅ Try-catch blocks
- ✅ Meaningful error messages
- ✅ Proper HTTP status codes
- ✅ Logging for debugging

### **Documentation**
- ✅ Docstrings for all functions
- ✅ Type hints
- ✅ API documentation
- ✅ Architecture documentation

---

## 🎓 Learning Outcomes

### **Software Engineering**
- MVC architecture
- Dependency injection
- RESTful API design
- Database design

### **Computer Vision**
- Face recognition
- Image processing
- Feature extraction
- Similarity matching

### **Python Development**
- Flask framework
- SQLite database
- Unit testing
- Package structure

---

**Created:** 2026-01-24  
**Version:** 1.0.0  
**Status:** ✅ Production Ready