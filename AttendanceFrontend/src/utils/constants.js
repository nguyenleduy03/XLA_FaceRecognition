// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://localhost:5003',
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
  }
}

// Camera Configuration
export const CAMERA_CONFIG = {
  VIDEO_CONSTRAINTS: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    facingMode: 'user'
  },
  CAPTURE_FORMAT: 'image/jpeg',
  CAPTURE_QUALITY: 0.8
}

// Recognition Thresholds
export const RECOGNITION_CONFIG = {
  CONFIDENCE_THRESHOLD: 0.6,
  HIGH_CONFIDENCE: 0.8,
  MEDIUM_CONFIDENCE: 0.7,
  LOW_CONFIDENCE: 0.6
}

// UI Constants
export const UI_CONFIG = {
  TOAST_DURATION: 3000,
  LOADING_DELAY: 500,
  REFRESH_INTERVAL: 30000
}

// Navigation Items
export const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: 'LayoutDashboard'
  },
  {
    id: 'attendance',
    label: 'Attendance',
    path: '/attendance',
    icon: 'Clock'
  },
  {
    id: 'employees',
    label: 'Employees',
    path: '/employees',
    icon: 'Users'
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/reports',
    icon: 'BarChart3'
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: 'Settings'
  }
]

// Attendance Actions
export const ATTENDANCE_ACTIONS = {
  CHECKIN: 'checkin',
  CHECKOUT: 'checkout'
}

// Employee Registration
export const EMPLOYEE_CONFIG = {
  MIN_IMAGES: 3,
  MAX_IMAGES: 7,
  RECOMMENDED_IMAGES: 5
}