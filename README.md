# 🎭 Face Recognition & Anti-Spoofing System

Hệ thống nhận diện khuôn mặt kết hợp chống giả mạo (Anti-Spoofing) với phân tích thuộc tính khuôn mặt realtime.

## 🎯 Tính năng

- ✅ **Face Detection**: Phát hiện khuôn mặt trong video
- ✅ **Anti-Spoofing**: Phân biệt người thật vs ảnh giả
- ✅ **Emotion Recognition**: Nhận diện cảm xúc (Happy, Sad, Angry, etc.)
- ✅ **Demographics Analysis**: Giới tính, tuổi, chủng tộc
- ✅ **Real-time Processing**: Xử lý trực tiếp từ webcam
- ✅ **Modern Web UI**: Giao diện web hiện đại

## 🏗️ Kiến trúc

```
┌─────────────────────────────────────────┐
│   Frontend (React + Vite)               │
│   http://localhost:3000                 │
│   - Webcam capture                      │
│   - Results visualization               │
└──────────────┬──────────────────────────┘
               │ HTTP POST /analyze
               ▼
┌─────────────────────────────────────────┐
│   Backend (Flask API)                   │
│   http://localhost:5001                 │
│   ┌───────────────────────────────┐    │
│   │ 1. Anti-Spoofing (MiniFASNet) │    │
│   │    → REAL or FAKE             │    │
│   └───────────┬───────────────────┘    │
│               ▼                         │
│   ┌───────────────────────────────┐    │
│   │ 2. Face Analysis (DeepFace)   │    │
│   │    → Emotion, Age, Gender     │    │
│   └───────────────────────────────┘    │
└─────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Webcam
- Windows/Linux/Mac

### 1. Clone Repository
```bash
git clone <repository-url>
cd FaceRecognition
```

### 2. Setup Backend
```bash
cd FaceRecognition
pip install -r requirements.txt
py VideoAuthenticator.py
```

Backend sẽ chạy trên `http://localhost:5001`

### 3. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend sẽ chạy trên `http://localhost:3000`

### 4. Open Browser
```
http://localhost:3000
```

## 📖 Hướng dẫn sử dụng

1. Mở `http://localhost:3000`
2. Cho phép truy cập camera
3. Click **"Start Analysis"**
4. Xem kết quả realtime bên phải

## 🧪 Testing

### Test Backend
```bash
cd FaceRecognition
py test_simple.py
```

### Test với Webcam
```bash
cd FaceRecognition
py test_api.py
```

Xem chi tiết: [TEST_GUIDE.md](TEST_GUIDE.md)

## 📂 Cấu trúc dự án

```
.
├── FaceRecognition/          # Backend
│   ├── VideoAuthenticator.py # Flask API server
│   ├── test.py               # Anti-spoofing test
│   ├── src/                  # Anti-spoofing modules
│   ├── resources/            # Pre-trained models
│   └── test_api.py           # API test script
│
├── frontend/                 # Frontend
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── services/         # API integration
│   │   └── App.jsx           # Main app
│   └── package.json
│
├── TEST_GUIDE.md             # Hướng dẫn test
└── README.md                 # File này
```

## 🧠 Công nghệ

### Backend
- **Flask**: Web framework
- **DeepFace**: Face recognition & analysis
- **MiniFASNet**: Anti-spoofing detection
- **TensorFlow**: Deep learning
- **OpenCV**: Computer vision

### Frontend
- **React 18**: UI framework
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **Axios**: HTTP client
- **react-webcam**: Camera access

## 📊 Models

| Model | Purpose | Dataset | Accuracy |
|-------|---------|---------|----------|
| MiniFASNet | Anti-spoofing | CASIA-SURF | ~95% |
| VGG-Face | Face recognition | VGGFace2 | ~98% |
| Facenet | Face embedding | CASIA-WebFace | ~99% |
| Emotion Model | Emotion detection | FER2013 | ~65% |
| Age/Gender | Demographics | UTKFace | ~85% |

## 🎓 Cho đồ án môn học

### Điểm mạnh
- ✅ Kết hợp nhiều công nghệ AI
- ✅ Có tính ứng dụng thực tế
- ✅ Demo trực quan, dễ trình bày
- ✅ Code có cấu trúc tốt
- ✅ Tài liệu đầy đủ

### Nội dung báo cáo
1. **Giới thiệu**: Bài toán và ứng dụng
2. **Cơ sở lý thuyết**: 
   - CNN, Siamese Networks
   - Anti-spoofing techniques
   - Face embedding
3. **Thiết kế hệ thống**: Kiến trúc, pipeline
4. **Kết quả**: Screenshots, metrics
5. **Đánh giá**: Ưu/nhược điểm, hướng phát triển

## 🐛 Troubleshooting

### Backend không chạy
```bash
# Kiểm tra dependencies
pip install -r requirements.txt

# Chạy lại
py VideoAuthenticator.py
```

### Frontend không kết nối
```bash
# Kiểm tra backend
curl http://localhost:5001/status

# Kiểm tra CORS
# Đảm bảo CORS(app) trong VideoAuthenticator.py
```

### Camera không hoạt động
- Cho phép camera trong browser
- Đóng apps khác đang dùng camera
- Thử browser khác (Chrome khuyến nghị)

## 📈 Performance

- **First run**: 30-60s (download models)
- **Subsequent runs**: 2-5s per frame
- **FPS**: ~10-15 FPS
- **Latency**: ~2s end-to-end

## 🔐 Security

- ✅ Anti-spoofing protection
- ✅ No data storage (privacy-first)
- ✅ Local processing
- ⚠️ Development server (not for production)

## 📝 License

MIT License

## 👥 Contributors

- Your Name - Initial work

## 🙏 Acknowledgments

- [DeepFace](https://github.com/serengil/deepface)
- [Silent-Face-Anti-Spoofing](https://github.com/minivision-ai/Silent-Face-Anti-Spoofing)
- VGGFace2, FER2013 datasets

## 📞 Support

Nếu gặp vấn đề:
1. Đọc [TEST_GUIDE.md](TEST_GUIDE.md)
2. Check terminal output
3. Check browser console (F12)
4. Create an issue

---

**Made with ❤️ for Computer Vision course**
