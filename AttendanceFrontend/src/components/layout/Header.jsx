import { useState, useEffect } from 'react'
import { UserCheck, Wifi, WifiOff, Clock } from 'lucide-react'
import apiService from '../../services/api'

export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [serviceStatus, setServiceStatus] = useState({ online: false })

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Check service status
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const status = await apiService.checkStatus()
        setServiceStatus(status)
      } catch (error) {
        setServiceStatus({ online: false, error: error.message })
      }
    }

    checkStatus()
    
    // Check every 30 seconds
    const statusTimer = setInterval(checkStatus, 30000)
    
    return () => clearInterval(statusTimer)
  }, [])

  const formatTime = (date) => {
    return date.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <UserCheck className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Attendance System
              </h1>
              <p className="text-xs text-gray-500">
                Face Recognition & Time Tracking
              </p>
            </div>
          </div>

          {/* Status and Time */}
          <div className="flex items-center space-x-6">
            {/* Service Status */}
            <div className="flex items-center space-x-2">
              {serviceStatus.online ? (
                <>
                  <Wifi className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-green-600 font-medium">
                    Connected
                  </span>
                </>
              ) : (
                <>
                  <WifiOff className="h-4 w-4 text-red-500" />
                  <span className="text-sm text-red-600 font-medium">
                    Disconnected
                  </span>
                </>
              )}
            </div>

            {/* Current Time */}
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="h-4 w-4" />
              <div className="text-right">
                <div className="text-sm font-medium">
                  {formatTime(currentTime)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatDate(currentTime)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Service Status Details */}
      {serviceStatus.online && serviceStatus.data && (
        <div className="bg-green-50 border-t border-green-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-4 text-green-700">
                <span>✅ AttendanceService: Port {serviceStatus.data.port}</span>
                <span>👥 Employees: {serviceStatus.data.statistics?.total_employees || 0}</span>
              </div>
              <div className="text-green-600 text-xs">
                Last updated: {formatTime(new Date())}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Status */}
      {!serviceStatus.online && (
        <div className="bg-red-50 border-t border-red-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
            <div className="text-sm text-red-700">
              ❌ Cannot connect to AttendanceService (Port 5003)
              {serviceStatus.error && (
                <span className="ml-2 text-red-600">- {serviceStatus.error}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}