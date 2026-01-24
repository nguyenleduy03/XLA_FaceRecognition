# 🎯 Hệ thống Chấm công bằng Nhận diện Khuôn mặt

## 📋 Tổng quan

Hệ thống chấm công tự động sử dụng công nghệ nhận diện khuôn mặt (Face Recognition) để:
- Đăng ký khuôn mặt nhân viên
- Nhận diện "ai là ai" trong thời gian thực
- Chấm công tự động (check-in/check-out)
- Quản lý lịch sử và báo cáo

---

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────┐
│  Frontend (React + Vite) - Port 3000            │
│  ├── Realtime Mode (Analysis)                   │
│  ├── Game Mode (Gesture Control)                │
│  └── Attendance Mode (NEW) ✨                   │
│      ├── Register Employee                      │
│      ├── Check-in/Check-out                     │
│      ├── Attendance History                     │
│      └── Employee Management                    │
└──────────────┬──────────────────────────────────┘
               │
       ┌───────┴────────┬────────────┐
       ▼                ▼            ▼
┌──────────────┐  ┌──────────┐  ┌──────────────┐
│ Main Backend │  │ Landmark │  │ Attendance   │
│ Port 5001    │  │ Port 5002│  │ Port 5003    │
│              │  │          │  │ (NEW) ✨     │
│ - Anti-Spoof │  │ - 468pts │  │              │
│ - DeepFace   │  │ - Gesture│  │ - Register   │
│ - Emotion    │  │          │  │ - Recognize  │
│ - Age/Gender │  │          │  │ - Checkin    │
└──────────────┘  └──────────┘  │ - Checkout   │
                                 │              │
                                 └──────┬───────┘
                                        ▼
                                 ┌──────────────┐
                                 │ SQLite DB    │
                                 │ - employees  │
                                 │ - embeddings │
                                 │ - logs       │
                                 └──────────────┘
```

---

## 🎯 Tính năng mới

### 1. Đăng ký nhân viên (Register)
- Nhập thông tin: ID, Tên, Phòng ban, Email, SĐT
- Chụp 3-5 ảnh khuôn mặt từ nhiều góc
- Trích xuất face embeddings (512-d vector)
- Lưu vào database

### 2. Nhận diện khuôn mặt (Recognize)
- Capture frame từ webcam
- Trích xuất embedding
- So sánh với database (cosine similarity)
- Tìm người giống nhất (threshold > 0.6)
- Trả về thông tin nhân viên

### 3. Chấm công (Check-in/Check-out)
- Nhận diện khuôn mặt tự động
- Kiểm tra trạng thái (đã check-in chưa?)
- Ghi log vào database
- Hiển thị thông báo

### 4. Lịch sử & Báo cáo
- Xem lịch sử chấm công theo nhân viên/ngày
- Báo cáo tổng hợp hàng ngày
- Thống kê tỷ lệ đi làm

---

## 🔬 Công nghệ sử dụng

### Backend (AttendanceService - Port 5003)
- **Flask**: REST API framework
- **DeepFace**: Face recognition library
- **Facenet512**: Face embedding model (512-d vector)
- **SQLite**: Database
- **OpenCV**: Image processing
- **scikit-learn**: Cosine similarity

### Database Schema
```sql
employees (
  id, name, department, position, 
  email, phone, created_at, status
)

face_embeddings (
  id, employee_id, embedding_blob, created_at
)

attendance_logs (
  id, employee_id, type, timestamp, similarity
)
```

---

## 📊 Pipeline xử lý

### Đăng ký (Registration)
```
Images (3-5 ảnh)
    ↓
Face Detection (OpenCV)
    ↓
Extract Embeddings (Facenet512)
    ├─ Image 1 → Embedding 1 (512-d)
    ├─ Image 2 → Embedding 2 (512-d)
    └─ Image 3 → Embedding 3 (512-d)
    ↓
Save to Database (pickle format)
    ↓
Success!
```

### Nhận diện (Recognition)
```
Webcam Frame
    ↓
Face Detection
    ↓
Extract Embedding (512-d)
    ↓
Load All Embeddings from DB
    ↓
Calculate Cosine Similarity
    ├─ Employee 1: 0.45
    ├─ Employee 2: 0.87 ← Best match
    └─ Employee 3: 0.52
    ↓
Check Threshold (> 0.6)
    ↓
Return Employee Info
```

### Chấm công (Attendance)
```
Webcam Frame
    ↓
Recognize Face
    ↓
Check Status
    ├─ Already checked in? → Error
    └─ Not checked in? → Continue
    ↓
Log to Database
    ├─ employee_id
    ├─ type (checkin/checkout)
    ├─ timestamp
    └─ similarity
    ↓
Display Message
```

---

## 🎓 Giá trị học thuật

### 1. Computer Vision
- **Face Detection**: Phát hiện khuôn mặt trong ảnh
- **Feature Extraction**: Trích xuất đặc trưng (embeddings)
- **Similarity Matching**: So sánh độ tương đồng

### 2. Machine Learning
- **Deep Learning**: CNN (Convolutional Neural Networks)
- **Transfer Learning**: Sử dụng pre-trained models
- **Metric Learning**: Face embeddings trong không gian vector

### 3. Software Engineering
- **Microservices**: Kiến trúc tách biệt services
- **RESTful API**: Thiết kế API chuẩn
- **Database Design**: Thiết kế schema tối ưu

### 4. Ứng dụng thực tế
- **Attendance System**: Hệ thống chấm công
- **Access Control**: Kiểm soát ra vào
- **Security**: An ninh, giám sát

---

## 🚀 Cách sử dụng

### 1. Cài đặt

```bash
# Tạo virtual environment
cd AttendanceService
python -m venv venv

# Activate (Windows)
venv\Scripts\activate.bat

# Install dependencies
pip install -r requirements.txt
```

### 2. Chạy service

```bash
# Chạy AttendanceService
python attendance_api.py

# Hoặc dùng script
start_venv.bat
```

### 3. Chạy tất cả services

```bash
# Từ thư mục gốc
start_all_services.bat
```

Sẽ mở 4 terminal:
1. FaceRecognition (5001)
2. LandmarkService (5002)
3. AttendanceService (5003) ← MỚI
4. Frontend (3000)

### 4. Sử dụng trên Frontend

1. Mở `http://localhost:3000`
2. Click **"Attendance"** ở sidebar
3. Chọn tab:
   - **Register**: Đăng ký nhân viên mới
   - **Check-in/Check-out**: Chấm công
   - **History**: Xem lịch sử

---

## 📝 Workflow thực tế

### Đăng ký nhân viên mới

1. Admin vào tab "Register"
2. Nhập thông tin:
   - Mã NV: NV001
   - Tên: Nguyễn Văn A
   - Phòng ban: IT
   - Email, SĐT (optional)
3. Click "Capture Images"
4. Chụp 3-5 ảnh từ nhiều góc:
   - Mặt thẳng
   - Nghiêng trái
   - Nghiêng phải
   - Cười
   - Nghiêm túc
5. Click "Register"
6. Hệ thống xử lý và lưu vào DB

### Chấm công hàng ngày

**Sáng (Check-in):**
1. Nhân viên đứng trước camera
2. Hệ thống tự động nhận diện
3. Hiển thị: "Chào Nguyễn Văn A! Chấm công thành công."
4. Ghi log: 08:30:15

**Chiều (Check-out):**
1. Nhân viên đứng trước camera
2. Hệ thống nhận diện
3. Hiển thị: "Tạm biệt Nguyễn Văn A! Hẹn gặp lại."
4. Ghi log: 17:45:20

### Xem báo cáo

**Lịch sử cá nhân:**
- Chọn nhân viên
- Chọn ngày
- Xem chi tiết check-in/check-out

**Báo cáo tổng hợp:**
- Chọn ngày
- Xem danh sách:
  - Có mặt: 8/10 (80%)
  - Vắng mặt: 2/10 (20%)

---

## 🔒 Bảo mật

### 1. Privacy
- Chỉ lưu embeddings (vector 512-d)
- Không lưu ảnh gốc
- Không thể reconstruct ảnh từ embedding

### 2. Anti-Spoofing
- Có thể tích hợp với FaceRecognition (5001)
- Kiểm tra REAL/FAKE trước khi nhận diện
- Chống giả mạo bằng ảnh/video

### 3. Accuracy
- Threshold: 0.6 (có thể điều chỉnh)
- Similarity > 0.8: High confidence
- Similarity 0.7-0.8: Medium confidence
- Similarity 0.6-0.7: Low confidence

---

## 📊 Performance

### Registration
- **Time**: ~2-3s per image
- **Storage**: ~2KB per embedding
- **Recommended**: 3-5 images per employee

### Recognition
- **Time**: ~1-2s per frame
- **Accuracy**: ~99% (Facenet512)
- **Threshold**: 0.6 (adjustable)

### Database
- **SQLite**: Suitable for <1000 employees
- **PostgreSQL**: For larger scale
- **Embeddings**: Stored as BLOB (pickle)

---

## 🎯 So sánh với các services khác

| Feature | FaceRecognition (5001) | LandmarkService (5002) | AttendanceService (5003) |
|---------|------------------------|------------------------|--------------------------|
| **Chức năng** | Analysis | Landmarks | Recognition |
| **Output** | Emotion, Age, Gender | 468 points | Employee ID |
| **Database** | ❌ | ❌ | ✅ SQLite |
| **Use case** | Phân tích khuôn mặt | Game control | Chấm công |
| **Model** | DeepFace | MediaPipe | Facenet512 |

---

## 🔧 Troubleshooting

### Service không start
```bash
# Check port
netstat -ano | findstr :5003

# Kill process
taskkill /PID <PID> /F
```

### No face detected
- Đảm bảo ánh sáng tốt
- Khuôn mặt rõ ràng, không bị che
- Thử nhiều góc độ khi đăng ký

### Recognition không chính xác
- Tăng số ảnh khi đăng ký (5-10 ảnh)
- Chụp từ nhiều góc độ
- Đảm bảo chất lượng ảnh tốt
- Điều chỉnh threshold nếu cần

---

## 📚 Tài liệu tham khảo

- [DeepFace](https://github.com/serengil/deepface)
- [Facenet](https://arxiv.org/abs/1503.03832)
- [Face Recognition](https://en.wikipedia.org/wiki/Facial_recognition_system)
- [API Documentation](AttendanceService/API_DOCUMENTATION.md)

---

## 🎉 Kết luận

Hệ thống chấm công bằng nhận diện khuôn mặt là một ứng dụng thực tế của:
- Computer Vision
- Deep Learning
- Software Engineering

Phù hợp cho:
- Đồ án môn học
- Demo công nghệ
- Proof of concept
- Nghiên cứu học thuật

**Ưu điểm:**
- ✅ Tự động, không cần thẻ/vân tay
- ✅ Nhanh chóng, tiện lợi
- ✅ Khó gian lận (với anti-spoofing)
- ✅ Dễ quản lý, báo cáo

**Hạn chế:**
- ⚠️ Cần ánh sáng tốt
- ⚠️ Ảnh hưởng bởi góc chụp
- ⚠️ Cần database lớn cho nhiều người

---

**Status:** ✅ HOÀN THÀNH
**Ready for:** Demo & Integration
