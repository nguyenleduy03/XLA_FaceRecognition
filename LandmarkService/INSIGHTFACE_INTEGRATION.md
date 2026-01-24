# InsightFace Integration

## Tổng quan

Landmark Service hiện hỗ trợ **2 phương pháp** phát hiện landmarks:

### 1. MediaPipe Face Mesh (Endpoint: `/landmark`)
- **468 điểm landmarks** 2D
- Độ chính xác cao cho facial mesh
- Phù hợp cho: Face mesh visualization, detailed facial mapping

### 2. InsightFace (Endpoint: `/insightface`) ⭐ MỚI
- **106 điểm landmarks 2D** + **68 điểm landmarks 3D**
- **Age và Gender detection**
- **Face recognition embeddings** (512-d vector)
- **Pose estimation**
- Phù hợp cho: Comprehensive face analysis, age/gender detection, face recognition

---

## API Endpoints

### `/insightface` - POST

Phát hiện landmarks và thuộc tính khuôn mặt bằng InsightFace.

**Request:**
```
POST http://localhost:5002/insightface
Content-Type: multipart/form-data

Body:
- frame: image file (JPEG/PNG)
```

**Response:**
```json
{
  "face_detected": true,
  "method": "InsightFace",
  "bbox": [x1, y1, x2, y2],
  "det_score": 0.99,
  "landmarks": {
    "2d_106": [
      {"x": 100.5, "y": 200.3},
      ...
    ],
    "3d_68": [
      {"x": 100.5, "y": 200.3, "z": 50.2},
      ...
    ],
    "5_points": [
      {"x": 150.0, "y": 180.0},
      ...
    ]
  },
  "attributes": {
    "age": 25,
    "gender": "Male"
  },
  "metrics": {
    "total_landmarks_2d": 106,
    "total_landmarks_3d": 68,
    "embedding_size": 512
  }
}
```

---

## So sánh MediaPipe vs InsightFace

| Tính năng | MediaPipe | InsightFace |
|-----------|-----------|-------------|
| **Số điểm landmarks** | 468 (2D) | 106 (2D) + 68 (3D) |
| **3D landmarks** | ❌ | ✅ |
| **Age detection** | ❌ | ✅ |
| **Gender detection** | ❌ | ✅ |
| **Face recognition** | ❌ | ✅ (512-d embedding) |
| **Pose estimation** | ❌ | ✅ |
| **Tốc độ** | Nhanh | Trung bình |
| **Độ chính xác** | Cao (mesh) | Cao (analysis) |
| **Use case** | Face mesh, AR filters | Face analysis, recognition |

---

## Cài đặt

InsightFace đã được cài trong virtual environment:

```bash
# Đã cài sẵn trong LandmarkService/venv/
insightface==0.2.1
onnxruntime==1.23.2
```

---

## Sử dụng

### 1. Khởi động Landmark Service

```bash
# Windows
LandmarkService\venv\Scripts\python.exe LandmarkService\landmark_api.py

# Hoặc dùng start_services.bat
start_services.bat
```

### 2. Test InsightFace endpoint

```python
import requests

url = "http://localhost:5002/insightface"
files = {'frame': open('test_image.jpg', 'rb')}
response = requests.post(url, files=files)
result = response.json()

print(f"Age: {result['attributes']['age']}")
print(f"Gender: {result['attributes']['gender']}")
print(f"Landmarks 2D: {len(result['landmarks']['2d_106'])}")
print(f"Landmarks 3D: {len(result['landmarks']['3d_68'])}")
```

---

## Frontend Integration

Để sử dụng InsightFace trong frontend, cập nhật `api.js`:

```javascript
// Thêm function mới
export async function detectInsightFace(imageSrc) {
  try {
    const formData = new FormData()
    const blob = base64ToBlob(imageSrc)
    formData.append('frame', blob, 'frame.jpg')

    const response = await landmarkApi.post('/insightface', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    })

    return response.data
  } catch (error) {
    console.error('InsightFace API Error:', error)
    throw new Error(error.response?.data?.message || 'InsightFace detection failed')
  }
}
```

---

## Lưu ý

1. **Model Download**: Lần đầu chạy, InsightFace sẽ tự động download models (~300MB)
2. **Performance**: InsightFace chậm hơn MediaPipe một chút do phân tích nhiều thông tin hơn
3. **Memory**: InsightFace cần nhiều RAM hơn (~500MB)
4. **CPU vs GPU**: Hiện tại dùng CPU, có thể cài `onnxruntime-gpu` để tăng tốc

---

## Troubleshooting

### Lỗi: "InsightFace not initialized"
- Kiểm tra models đã download chưa
- Xem log khi khởi động service

### Lỗi: "No face detected"
- Đảm bảo ảnh có khuôn mặt rõ ràng
- Thử tăng kích thước ảnh

### Lỗi: Memory error
- Giảm `det_size` trong code: `app.prepare(ctx_id=0, det_size=(320, 320))`

---

## Tài liệu tham khảo

- [InsightFace GitHub](https://github.com/deepinsight/insightface)
- [InsightFace Python Package](https://github.com/deepinsight/insightface/tree/master/python-package)
- [Model Zoo](https://github.com/deepinsight/insightface/wiki/Model-Zoo)
