# Landmark Detection Service

Dịch vụ phát hiện landmark khuôn mặt độc lập sử dụng MediaPipe Face Mesh.

## Tính năng

- ✅ 468 điểm landmark 3D chính xác
- ✅ Phát hiện realtime (CPU)
- ✅ Không phụ thuộc TensorFlow/DeepFace
- ✅ API riêng biệt trên port 5002

## Cài đặt

```bash
cd LandmarkService
pip install -r requirements.txt
```

## Chạy service

```bash
python landmark_api.py
```

Service sẽ chạy trên: `http://localhost:5002`

## API Endpoints

### 1. Health Check
```
GET /status
```

Response:
```json
{
  "status": "running",
  "service": "Landmark Detection Service",
  "method": "MediaPipe Face Mesh",
  "landmarks": 468,
  "port": 5002
}
```

### 2. Detect Landmarks
```
POST /landmark
Content-Type: multipart/form-data
Body: frame (image file)
```

Response:
```json
{
  "face_detected": true,
  "landmarks": {
    "left_eye": [...],
    "right_eye": [...],
    "nose": [...],
    "mouth": [...]
  },
  "metrics": {
    "eye_distance": 76.0,
    "face_orientation": {
      "yaw": 0.15,
      "pitch": 5.6,
      "roll": 0.0
    }
  }
}
```

## Kiến trúc

```
Frontend (React)
    ↓
Landmark Service (Port 5002)
    ↓
MediaPipe Face Mesh
    ↓
468 landmarks
```

## Lưu ý

- Service này KHÔNG sử dụng TensorFlow
- Chạy độc lập với backend chính (port 5001)
- Sử dụng protobuf 4.25.3 (tương thích MediaPipe)
