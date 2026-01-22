# Face Recognition & Anti-Spoofing Frontend

Modern web application for real-time face recognition with anti-spoofing detection.

## 🚀 Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **react-webcam** - Webcam integration
- **lucide-react** - Icons

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.jsx          # Top navigation bar
│   │   │   └── Sidebar.jsx         # Side navigation menu
│   │   ├── webcam/
│   │   │   └── WebcamView.jsx      # Webcam capture & display
│   │   ├── results/
│   │   │   ├── ResultsPanel.jsx    # Analysis results display
│   │   │   └── EmotionChart.jsx    # Emotion visualization
│   │   └── controls/
│   │       └── ControlPanel.jsx    # Start/Stop controls
│   ├── services/
│   │   └── api.js                  # Backend API integration
│   ├── App.jsx                     # Main app component
│   ├── main.jsx                    # Entry point
│   └── index.css                   # Global styles
├── public/                         # Static assets
├── index.html                      # HTML template
├── package.json                    # Dependencies
├── vite.config.js                  # Vite configuration
└── tailwind.config.js              # Tailwind configuration
```

## 🛠️ Installation

```bash
cd frontend
npm install
```

## 🏃 Development

```bash
npm run dev
```

App will run on `http://localhost:3000`

## 🔧 Configuration

Create `.env` file:

```env
VITE_API_URL=http://localhost:5001
```

## 📦 Build for Production

```bash
npm run build
```

Output will be in `dist/` folder.

## 🎨 Features

### ✅ Implemented
- Real-time webcam capture
- Modern dark theme UI
- Responsive layout
- Anti-spoofing status display
- Emotion analysis visualization
- Demographics display (age, gender)
- Control panel (start/stop)
- Mode switching (realtime/upload)

### 🚧 To Implement
- Video upload functionality
- Analytics dashboard
- Settings panel
- Export results
- History/logs
- Multi-language support

## 🔌 API Integration

The frontend connects to Flask backend on port 5001:

- `POST /analyze` - Analyze single frame
- `POST /face_match` - Video verification
- `GET /status` - System status

## 🎯 Usage

1. Start backend server (Flask)
2. Start frontend dev server
3. Allow camera permissions
4. Click "Start Analysis"
5. View real-time results

## 📱 Responsive Design

- Desktop: Full layout with sidebar
- Tablet: Collapsible sidebar
- Mobile: Stack layout

## 🎨 Customization

### Colors
Edit `tailwind.config.js` to change theme colors.

### Components
All components are in `src/components/` - fully modular and reusable.

## 🐛 Troubleshooting

**Camera not working:**
- Check browser permissions
- Use HTTPS or localhost
- Check webcam is not used by other apps

**Backend connection failed:**
- Ensure Flask server is running
- Check CORS settings
- Verify API_URL in .env

## 📄 License

MIT
