# 🏗️ Architecture - Attendance Service

## 📋 Overview

AttendanceService là service độc lập chạy trên port 5003, chuyên xử lý:
- Face Recognition (Nhận diện khuôn mặt)
- Attendance Management (Quản lý chấm công)

---

## 🎯 Design Principles

### 1. Separation of Concerns
- **FaceRecognition (5001)**: Analysis (emotion, age, gender)
- **LandmarkService (5002)**: Landmarks detection (468 points)
- **AttendanceService (5003)**: Recognition + Attendance ← NEW

### 2. Microservices Architecture
- Mỗi service độc lập
- Có thể deploy riêng
- Có thể scale riêng
- Không ảnh hưởng lẫn nhau

### 3. Single Responsibility
- AttendanceService chỉ làm 1 việc: Face Recognition + Attendance
- Không làm analysis, không làm landmarks
- Focus vào accuracy và performance

---

## 📁 File Structure

```
AttendanceService/
├── attendance_api.py           # Flask API server (main entry)
├── face_recognizer.py          # Face recognition logic
├── database.py                 # Database manager
├── requirements.txt            # Python dependencies
├── venv/                       # Virtual environment
├── data/
│   └── attendance.db           # SQLite database
├── models/                     # DeepFace models cache
├── start.bat                   # Start script (no venv)
├── start_venv.bat              # Start script (with venv)
├── test_api.py                 # API test suite
├── README.md                   # Documentation
├── INSTALL.md                  # Installation guide
├── API_DOCUMENTATION.md        # API reference
├── ARCHITECTURE.md             # This file
└── .gitignore                  # Git ignore rules
```

---

## 🔧 Components

### 1. attendance_api.py (Flask Server)

**Responsibilities:**
- HTTP request handling
- Image decoding (base64/file)
- API endpoint routing
- Error handling
- Response formatting

**Endpoints:**
```python
GET  /status                    # Health check
POST /register                  # Register employee
POST /recognize                 # Recognize face
POST /checkin                   # Check-in
POST /checkout                  # Check-out
GET  /employees                 # List employees
GET  /employee/:id              # Get employee
DELETE /employee/:id            # Delete employee
GET  /attendance/history        # Get history
GET  /attendance/report         # Get report
```

---

### 2. face_recognizer.py (Recognition Logic)

**Responsibilities:**
- Face embedding extraction
- Face recognition (similarity matching)
- Employee registration
- Face verification

**Key Methods:**
```python
class FaceRecognizer:
    def extract_embedding(image)
        # Extract 512-d embedding using Facenet512
        
    def register_face(employee_id, name, images)
        # Register new employee with multiple images
        
    def recognize_face(image)
        # Recognize face and return employee info
        
    def verify_face(image, employee_id)
        # Verify if image matches specific employee
```

**Algorithm:**
```
Input: Image (numpy array)
    ↓
Face Detection (DeepFace + OpenCV)
    ↓
Face Alignment (automatic)
    ↓
Feature Extraction (Facenet512 CNN)
    ↓
Embedding (512-d vector)
    ↓
Normalization (L2 norm)
    ↓
Output: Embedding vector
```

---

### 3. database.py (Database Manager)

**Responsibilities:**
- SQLite connection management
- CRUD operations
- Query optimization
- Data serialization (pickle)

**Tables:**

**employees:**
```sql
CREATE TABLE employees (
    id VARCHAR(20) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    department VARCHAR(50),
    position VARCHAR(50),
    email VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'active'
)
```

**face_embeddings:**
```sql
CREATE TABLE face_embeddings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id VARCHAR(20),
    embedding BLOB NOT NULL,  -- Pickle serialized numpy array
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
)
```

**attendance_logs:**
```sql
CREATE TABLE attendance_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id VARCHAR(20),
    type VARCHAR(10) NOT NULL,  -- 'checkin' or 'checkout'
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    similarity FLOAT,
    status VARCHAR(20) DEFAULT 'success',
    FOREIGN KEY (employee_id) REFERENCES employees(id)
)
```

---

## 🔬 Face Recognition Algorithm

### Facenet512 Model

**Architecture:**
- Input: 160x160 RGB image
- CNN: Inception-ResNet-v1
- Output: 512-dimensional embedding
- Loss: Triplet loss

**Training:**
- Dataset: CASIA-WebFace, VGGFace2
- Triplet mining: Hard positive/negative
- Optimization: Adam optimizer

**Inference:**
```
Image (H x W x 3)
    ↓
Resize to 160x160
    ↓
Normalize [-1, 1]
    ↓
CNN Forward Pass
    ├─ Conv layers
    ├─ Inception blocks
    ├─ Residual connections
    └─ Fully connected
    ↓
Embedding (512-d)
    ↓
L2 Normalization
    ↓
Unit vector (||v|| = 1)
```

### Similarity Matching

**Cosine Similarity:**
```python
similarity = cosine_similarity(embedding1, embedding2)
           = (embedding1 · embedding2) / (||embedding1|| × ||embedding2||)
           = embedding1 · embedding2  # (if normalized)
```

**Threshold:**
- similarity >= 0.8: High confidence (same person)
- similarity >= 0.7: Medium confidence
- similarity >= 0.6: Low confidence (threshold)
- similarity < 0.6: Different person

**Decision:**
```python
if similarity >= threshold:
    return "Same person"
else:
    return "Different person"
```

---

## 📊 Data Flow

### Registration Flow

```
Frontend
    ↓ POST /register
    ↓ {employee_id, name, images[]}
AttendanceService
    ↓
Validate Input
    ↓
For each image:
    ↓
    Extract Embedding (512-d)
    ↓
    Save to Database
    ↓
Return Success
    ↓
Frontend
    ↓
Display Confirmation
```

### Recognition Flow

```
Frontend (Webcam)
    ↓ Capture Frame
    ↓ POST /recognize
    ↓ {frame: image}
AttendanceService
    ↓
Extract Embedding
    ↓
Load All Embeddings from DB
    ↓
Calculate Similarities
    ├─ Employee 1: 0.45
    ├─ Employee 2: 0.87 ← Best
    └─ Employee 3: 0.52
    ↓
Find Best Match
    ↓
Check Threshold (> 0.6)
    ↓
Return Employee Info
    ↓
Frontend
    ↓
Display Result
```

### Check-in Flow

```
Frontend
    ↓ POST /checkin
    ↓ {frame: image}
AttendanceService
    ↓
Recognize Face
    ↓
Check if already checked in
    ├─ Yes → Return Error
    └─ No → Continue
    ↓
Log to Database
    ├─ employee_id
    ├─ type: 'checkin'
    ├─ timestamp
    └─ similarity
    ↓
Return Success
    ↓
Frontend
    ↓
Display "Chào [Name]!"
```

---

## 🔒 Security Considerations

### 1. Data Privacy
- Store embeddings, not raw images
- Embeddings are one-way (cannot reconstruct face)
- GDPR compliant (can delete data)

### 2. Authentication
- TODO: Add API key authentication
- TODO: Add JWT tokens
- TODO: Rate limiting

### 3. Input Validation
- Validate employee_id format
- Validate image format/size
- Sanitize SQL inputs (using parameterized queries)

### 4. Anti-Spoofing
- Can integrate with FaceRecognition (5001)
- Check REAL/FAKE before recognition
- Liveness detection (future)

---

## ⚡ Performance Optimization

### 1. Caching
- Cache employee embeddings in memory
- Reload only when database changes
- Use LRU cache for frequent queries

### 2. Database Indexing
```sql
CREATE INDEX idx_employee_id ON face_embeddings(employee_id);
CREATE INDEX idx_attendance_date ON attendance_logs(DATE(timestamp));
```

### 3. Batch Processing
- Process multiple images in parallel
- Use numpy vectorization
- GPU acceleration (if available)

### 4. Model Optimization
- Use ONNX runtime (faster inference)
- Quantization (reduce model size)
- TensorRT (NVIDIA GPUs)

---

## 📈 Scalability

### Current (SQLite)
- Suitable for: <1000 employees
- Performance: ~1-2s per recognition
- Storage: ~2KB per embedding

### Future (PostgreSQL)
- Suitable for: >1000 employees
- Performance: <1s per recognition
- Features: Replication, clustering

### Cloud Deployment
- Docker containerization
- Kubernetes orchestration
- Load balancing
- Auto-scaling

---

## 🧪 Testing Strategy

### Unit Tests
```python
test_extract_embedding()
test_register_face()
test_recognize_face()
test_database_operations()
```

### Integration Tests
```python
test_register_and_recognize()
test_checkin_checkout_flow()
test_attendance_report()
```

### Performance Tests
```python
test_recognition_speed()
test_database_query_speed()
test_concurrent_requests()
```

---

## 🔄 Future Enhancements

### Phase 1 (Current)
- ✅ Basic registration
- ✅ Face recognition
- ✅ Check-in/check-out
- ✅ History and reports

### Phase 2 (Next)
- ⬜ Anti-spoofing integration
- ⬜ Real-time recognition (video stream)
- ⬜ Multiple face detection
- ⬜ Face tracking

### Phase 3 (Future)
- ⬜ Mobile app integration
- ⬜ Cloud deployment
- ⬜ Advanced analytics
- ⬜ AI-powered insights

---

## 📚 References

- [DeepFace](https://github.com/serengil/deepface)
- [Facenet Paper](https://arxiv.org/abs/1503.03832)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)

---

**Version:** 1.0.0  
**Last Updated:** 2026-01-24  
**Status:** Production Ready
