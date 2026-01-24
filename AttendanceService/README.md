# 🎯 Attendance Service

Face Recognition + Attendance Management System

## 📋 Overview

Service độc lập cho hệ thống chấm công bằng nhận diện khuôn mặt.

**Port:** 5003

## 🚀 Features

- ✅ Face Registration (Đăng ký khuôn mặt nhân viên)
- ✅ Face Recognition (Nhận diện "ai là ai")
- ✅ Check-in/Check-out (Chấm công vào/ra)
- ✅ Attendance History (Lịch sử chấm công)
- ✅ Daily Reports (Báo cáo hàng ngày)
- ✅ Employee Management (Quản lý nhân viên)

## 🏗️ Architecture

```
AttendanceService (Port 5003)
├── attendance_api.py       # Flask API server
├── face_recognizer.py      # Face recognition logic
├── database.py             # SQLite database manager
└── data/
    └── attendance.db       # SQLite database
```

## 🔧 Installation

### 1. Create virtual environment

```bash
cd AttendanceService
python -m venv venv
```

### 2. Activate virtual environment

**Windows CMD:**
```bash
venv\Scripts\activate.bat
```

**Windows PowerShell:**
```bash
venv\Scripts\Activate.ps1
```

**Linux/Mac:**
```bash
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run service

```bash
python attendance_api.py
```

✅ Service will run on `http://localhost:5003`

## 📡 API Endpoints

### Health Check
```
GET /status
```

### Employee Management
```
POST   /register              # Register new employee
GET    /employees             # Get all employees
GET    /employee/:id          # Get employee details
DELETE /employee/:id          # Delete employee
```

### Face Recognition
```
POST /recognize               # Recognize face in image
```

### Attendance
```
POST /checkin                 # Check-in
POST /checkout                # Check-out
GET  /attendance/history      # Get history
GET  /attendance/report       # Get daily report
```

## 📝 Usage Examples

### 1. Register Employee

```bash
curl -X POST http://localhost:5003/register \
  -F "employee_id=NV001" \
  -F "name=Nguyen Van A" \
  -F "department=IT" \
  -F "image1=@photo1.jpg" \
  -F "image2=@photo2.jpg"
```

### 2. Check-in

```bash
curl -X POST http://localhost:5003/checkin \
  -F "frame=@webcam_capture.jpg"
```

### 3. Get Attendance History

```bash
curl http://localhost:5003/attendance/history?employee_id=NV001
```

## 🗄️ Database Schema

### employees
- id (PRIMARY KEY)
- name
- department
- position
- email
- phone
- created_at
- status

### face_embeddings
- id (AUTO INCREMENT)
- employee_id (FOREIGN KEY)
- embedding (BLOB - 512-d vector)
- created_at

### attendance_logs
- id (AUTO INCREMENT)
- employee_id (FOREIGN KEY)
- type (checkin/checkout)
- timestamp
- similarity

## 🔬 Technology

- **Flask** - REST API
- **DeepFace** - Face recognition (Facenet512)
- **SQLite** - Database
- **OpenCV** - Image processing
- **scikit-learn** - Cosine similarity

## 🎯 Face Recognition

### Model: Facenet512
- Embedding size: 512 dimensions
- Similarity threshold: 0.6
- Accuracy: ~99%

### Recognition Process
```
Image → Face Detection → Extract Embedding (512-d)
     → Compare with Database (Cosine Similarity)
     → Find Best Match (threshold > 0.6)
     → Return Employee Info
```

## 📊 Performance

- **Registration**: ~2-3s per image
- **Recognition**: ~1-2s per frame
- **Database**: SQLite (suitable for <1000 employees)

## 🔒 Security

- Face embeddings stored (not raw images)
- Similarity threshold prevents false positives
- Soft delete for employees (data retention)

## 🐛 Troubleshooting

### Port already in use
```bash
# Windows
netstat -ano | findstr :5003
taskkill /PID <PID> /F
```

### DeepFace model download
First run will download models (~100MB). Be patient!

### No face detected
- Ensure good lighting
- Face should be clearly visible
- Try multiple angles when registering

## 📚 Integration

### Frontend Integration
```javascript
// frontend/src/services/attendanceApi.js
const API_URL = 'http://localhost:5003'

export async function checkin(imageBlob) {
  const formData = new FormData()
  formData.append('frame', imageBlob)
  
  const response = await fetch(`${API_URL}/checkin`, {
    method: 'POST',
    body: formData
  })
  
  return response.json()
}
```

## 🎓 Academic Value

### Computer Vision
- Face detection
- Feature extraction (embeddings)
- Similarity matching

### Machine Learning
- Deep learning (CNN)
- Transfer learning (pre-trained models)
- Metric learning (face embeddings)

### Software Engineering
- Microservices architecture
- RESTful API design
- Database design

## 📄 License

MIT License
