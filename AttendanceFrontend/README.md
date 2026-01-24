# Attendance Frontend

Modern React frontend for the Face Recognition Attendance System.

## 🚀 Features

- **Dashboard**: Overview statistics and quick actions
- **Employee Management**: Register employees with face photos
- **Attendance Tracking**: Real-time check-in/check-out with webcam
- **Reports**: Daily attendance reports and data export
- **Settings**: System configuration and preferences

## 🛠️ Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling framework
- **Headless UI** - Accessible UI components
- **React Router** - Client-side routing
- **Lucide React** - Icon library

## 📦 Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Start development server**:
```bash
npm run dev
```

3. **Access the application**:
```
http://localhost:3001
```

## 🔧 Configuration

### Backend Connection
The frontend connects to AttendanceService on `http://localhost:5003`. Make sure the backend is running before using the frontend.

### Environment Variables
Create `.env` file if needed:
```env
VITE_API_BASE_URL=http://localhost:5003
```

## 📱 Usage

### 1. Dashboard
- View system statistics
- Quick access to main features
- Recent activity monitoring

### 2. Employee Management
- Register new employees with face photos
- View employee list with search/filter
- Manage employee information

### 3. Attendance Tracking
- Real-time face recognition
- Check-in/Check-out functionality
- Recognition confidence display

### 4. Reports
- Daily attendance reports
- Export data to CSV
- Attendance analytics

### 5. Settings
- Configure face recognition threshold
- Camera settings
- UI preferences

## 🎯 Key Components

### Services
- `api.js` - Base API service
- `attendance.js` - Attendance operations
- `employee.js` - Employee management
- `webcam.js` - Camera utilities

### Hooks
- `useWebcam` - Webcam management
- `useAttendance` - Attendance operations
- `useEmployees` - Employee data management

### Components
- **Common**: Button, Modal, Loading, Alert
- **Layout**: Header, Sidebar, Layout
- **Webcam**: WebcamCapture, ImagePreview
- **Employee**: EmployeeCard, RegisterForm, EmployeeList
- **Attendance**: CheckInOut
- **Dashboard**: StatsCard, QuickActions

## 🔒 Security Features

- Input validation for all forms
- Image format validation
- Confidence threshold checking
- Error handling and user feedback

## 📊 Performance

- Optimized image capture and processing
- Lazy loading for large employee lists
- Efficient state management
- Responsive design for all devices

## 🐛 Troubleshooting

### Camera Issues
- Ensure camera permissions are granted
- Check if camera is being used by other applications
- Try different browsers (Chrome recommended)

### Backend Connection
- Verify AttendanceService is running on port 5003
- Check network connectivity
- Review browser console for API errors

### Face Recognition
- Ensure good lighting conditions
- Position face clearly in camera view
- Register multiple face angles for better accuracy

## 🚀 Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 📝 Development

### Project Structure
```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── services/      # API services
├── hooks/         # Custom React hooks
├── utils/         # Utility functions
└── styles/        # Global styles
```

### Code Style
- Use functional components with hooks
- Follow React best practices
- Implement proper error handling
- Add loading states for async operations

## 🤝 Integration

This frontend is designed to work with:
- **AttendanceService** (Port 5003) - Main backend API
- **Face Recognition Models** - Facenet512 for embeddings
- **SQLite Database** - Employee and attendance data

## 📄 License

This project is part of the Face Recognition Attendance System.