# 📡 API Documentation - Attendance Service

Base URL: `http://localhost:5003`

---

## 🔍 Health Check

### GET /status

Check service status

**Response:**
```json
{
  "status": "running",
  "service": "Attendance Service",
  "port": 5003,
  "features": {
    "face_registration": "available",
    "face_recognition": "available",
    "attendance_logging": "available"
  },
  "statistics": {
    "total_employees": 10
  }
}
```

---

## 👤 Employee Management

### POST /register

Register new employee with face images

**Request (FormData):**
```
employee_id: "NV001"
name: "Nguyễn Văn A"
department: "IT"
position: "Developer"
email: "nva@company.com"
phone: "0123456789"
image1: File (JPEG/PNG)
image2: File (JPEG/PNG)
image3: File (JPEG/PNG)
...
```

**Request (JSON):**
```json
{
  "employee_id": "NV001",
  "name": "Nguyễn Văn A",
  "department": "IT",
  "position": "Developer",
  "email": "nva@company.com",
  "phone": "0123456789",
  "images": [
    "data:image/jpeg;base64,/9j/4AAQ...",
    "data:image/jpeg;base64,/9j/4AAQ..."
  ]
}
```

**Response (Success):**
```json
{
  "success": true,
  "employee_id": "NV001",
  "embeddings_count": 3,
  "failed_count": 0,
  "message": "Successfully registered Nguyễn Văn A"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Employee NV001 already exists"
}
```

---

### GET /employees

Get all active employees

**Response:**
```json
{
  "success": true,
  "count": 10,
  "employees": [
    {
      "id": "NV001",
      "name": "Nguyễn Văn A",
      "department": "IT",
      "position": "Developer",
      "email": "nva@company.com",
      "phone": "0123456789",
      "created_at": "2026-01-24 10:30:00",
      "status": "active",
      "embeddings_count": 3
    }
  ]
}
```

---

### GET /employee/:id

Get employee details

**Example:** `GET /employee/NV001`

**Response:**
```json
{
  "id": "NV001",
  "name": "Nguyễn Văn A",
  "department": "IT",
  "position": "Developer",
  "email": "nva@company.com",
  "phone": "0123456789",
  "created_at": "2026-01-24 10:30:00",
  "status": "active",
  "embeddings_count": 3
}
```

---

### DELETE /employee/:id

Delete employee (soft delete)

**Example:** `DELETE /employee/NV001`

**Response:**
```json
{
  "success": true,
  "message": "Employee NV001 deleted"
}
```

---

## 🔍 Face Recognition

### POST /recognize

Recognize face in image

**Request (FormData):**
```
frame: File (JPEG/PNG)
```

**Response (Recognized):**
```json
{
  "recognized": true,
  "employee_id": "NV001",
  "name": "Nguyễn Văn A",
  "department": "IT",
  "similarity": 0.87,
  "confidence": "high"
}
```

**Confidence Levels:**
- `high`: similarity >= 0.8
- `medium`: similarity >= 0.7
- `low`: similarity >= 0.6

**Response (Not Recognized):**
```json
{
  "recognized": false,
  "message": "No match found (best similarity: 0.45)"
}
```

---

## ⏰ Attendance

### POST /checkin

Check-in attendance

**Request (FormData):**
```
frame: File (JPEG/PNG)
```

**Response (Success):**
```json
{
  "success": true,
  "employee": {
    "id": "NV001",
    "name": "Nguyễn Văn A",
    "department": "IT"
  },
  "timestamp": "2026-01-24 08:30:15",
  "similarity": 0.87,
  "message": "Chào Nguyễn Văn A! Chấm công thành công."
}
```

**Response (Already Checked In):**
```json
{
  "success": false,
  "message": "Nguyễn Văn A đã chấm công vào rồi!",
  "employee": {
    "id": "NV001",
    "name": "Nguyễn Văn A"
  }
}
```

**Response (Not Recognized):**
```json
{
  "success": false,
  "message": "Face not recognized"
}
```

---

### POST /checkout

Check-out attendance

**Request (FormData):**
```
frame: File (JPEG/PNG)
```

**Response (Success):**
```json
{
  "success": true,
  "employee": {
    "id": "NV001",
    "name": "Nguyễn Văn A",
    "department": "IT"
  },
  "timestamp": "2026-01-24 17:45:20",
  "similarity": 0.85,
  "message": "Tạm biệt Nguyễn Văn A! Hẹn gặp lại."
}
```

**Response (Not Checked In):**
```json
{
  "success": false,
  "message": "Nguyễn Văn A chưa chấm công vào!",
  "employee": {
    "id": "NV001",
    "name": "Nguyễn Văn A"
  }
}
```

---

### GET /attendance/history

Get attendance history

**Query Parameters:**
- `employee_id` (optional): Filter by employee
- `date` (optional): Filter by date (YYYY-MM-DD)
- `limit` (optional): Max records (default: 100)

**Example:** `GET /attendance/history?employee_id=NV001&date=2026-01-24`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "history": [
    {
      "id": 1,
      "employee_id": "NV001",
      "name": "Nguyễn Văn A",
      "type": "checkout",
      "timestamp": "2026-01-24 17:45:20",
      "similarity": 0.85
    },
    {
      "id": 2,
      "employee_id": "NV001",
      "name": "Nguyễn Văn A",
      "type": "checkin",
      "timestamp": "2026-01-24 08:30:15",
      "similarity": 0.87
    }
  ]
}
```

---

### GET /attendance/report

Get daily attendance report

**Query Parameters:**
- `date` (optional): Report date (YYYY-MM-DD, default: today)

**Example:** `GET /attendance/report?date=2026-01-24`

**Response:**
```json
{
  "success": true,
  "date": "2026-01-24",
  "statistics": {
    "total": 10,
    "present": 8,
    "absent": 2,
    "attendance_rate": 80.0
  },
  "report": [
    {
      "employee_id": "NV001",
      "name": "Nguyễn Văn A",
      "department": "IT",
      "checkin": "2026-01-24 08:30:15",
      "checkout": "2026-01-24 17:45:20",
      "status": "present"
    },
    {
      "employee_id": "NV002",
      "name": "Trần Thị B",
      "department": "HR",
      "checkin": null,
      "checkout": null,
      "status": "absent"
    }
  ]
}
```

---

## 🔧 Error Responses

All endpoints may return error responses:

**400 Bad Request:**
```json
{
  "error": "employee_id and name are required"
}
```

**404 Not Found:**
```json
{
  "error": "Employee not found"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Database connection failed"
}
```

---

## 📝 Usage Examples

### cURL Examples

**Register Employee:**
```bash
curl -X POST http://localhost:5003/register \
  -F "employee_id=NV001" \
  -F "name=Nguyen Van A" \
  -F "department=IT" \
  -F "image1=@photo1.jpg" \
  -F "image2=@photo2.jpg"
```

**Check-in:**
```bash
curl -X POST http://localhost:5003/checkin \
  -F "frame=@webcam_capture.jpg"
```

**Get History:**
```bash
curl "http://localhost:5003/attendance/history?employee_id=NV001"
```

### JavaScript Examples

```javascript
// Register employee
const formData = new FormData()
formData.append('employee_id', 'NV001')
formData.append('name', 'Nguyen Van A')
formData.append('department', 'IT')
formData.append('image1', imageFile1)
formData.append('image2', imageFile2)

const response = await fetch('http://localhost:5003/register', {
  method: 'POST',
  body: formData
})

const result = await response.json()
console.log(result)
```

```javascript
// Check-in
const formData = new FormData()
formData.append('frame', webcamImageBlob)

const response = await fetch('http://localhost:5003/checkin', {
  method: 'POST',
  body: formData
})

const result = await response.json()
console.log(result)
```

---

## 🎯 Best Practices

### Registration
- Capture 3-5 images from different angles
- Ensure good lighting
- Face should be clearly visible
- Avoid glasses/masks if possible

### Recognition
- Use high-quality images (640x480 minimum)
- Ensure face is centered
- Good lighting conditions
- Face should occupy 30-50% of frame

### Performance
- Cache employee list in frontend
- Batch operations when possible
- Use appropriate image quality (not too large)

---

## 🔒 Security Considerations

- Use HTTPS in production
- Implement authentication/authorization
- Rate limiting for API endpoints
- Validate all inputs
- Sanitize file uploads
- Use environment variables for sensitive data
