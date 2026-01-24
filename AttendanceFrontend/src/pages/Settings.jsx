import { useState, useEffect } from 'react'
import { Settings as SettingsIcon, Camera, Shield, Database, Save } from 'lucide-react'
import Button from '../components/common/Button'
import Alert, { Toast } from '../components/common/Alert'
import { validateSettings } from '../utils/validation'
import webcamService from '../services/webcam'

export default function Settings() {
  const [settings, setSettings] = useState({
    // Face Recognition Settings
    confidenceThreshold: 0.6,
    
    // Camera Settings
    cameraWidth: 640,
    cameraHeight: 480,
    cameraQuality: 0.8,
    
    // System Settings
    autoHideResults: true,
    resultDisplayTime: 3000,
    enableSounds: false,
    
    // Security Settings
    requireMinImages: 3,
    maxImages: 7,
    sessionTimeout: 30
  })
  
  const [cameraInfo, setCameraInfo] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})
  const [toast, setToast] = useState(null)

  // Load camera information
  useEffect(() => {
    const loadCameraInfo = async () => {
      const info = await webcamService.checkAvailability()
      setCameraInfo(info)
    }
    
    loadCameraInfo()
  }, [])

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : 
               type === 'number' ? parseFloat(value) : value
    }))
    
    // Clear error when user changes input
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleSave = async () => {
    // Validate settings
    const validation = validateSettings(settings)
    
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setIsLoading(true)
    setErrors({})

    try {
      // In a real app, you would save to backend
      // For now, just save to localStorage
      localStorage.setItem('attendanceSettings', JSON.stringify(settings))
      
      setToast({
        type: 'success',
        title: 'Settings Saved',
        message: 'Your settings have been successfully updated.'
      })
    } catch (error) {
      setToast({
        type: 'error',
        title: 'Save Failed',
        message: error.message
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setSettings({
      confidenceThreshold: 0.6,
      cameraWidth: 640,
      cameraHeight: 480,
      cameraQuality: 0.8,
      autoHideResults: true,
      resultDisplayTime: 3000,
      enableSounds: false,
      requireMinImages: 3,
      maxImages: 7,
      sessionTimeout: 30
    })
    setErrors({})
  }

  const resolutionOptions = webcamService.getSupportedResolutions()

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Configure system preferences and behavior</p>
      </div>

      {/* Face Recognition Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Shield className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">Face Recognition</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confidence Threshold
            </label>
            <input
              type="number"
              name="confidenceThreshold"
              value={settings.confidenceThreshold}
              onChange={handleInputChange}
              min="0.1"
              max="1.0"
              step="0.1"
              className={`input-field ${errors.confidenceThreshold ? 'border-red-500' : ''}`}
            />
            <p className="text-xs text-gray-500 mt-1">
              Minimum confidence score for face recognition (0.1 - 1.0)
            </p>
            {errors.confidenceThreshold && (
              <p className="text-red-500 text-sm mt-1">{errors.confidenceThreshold}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Required Images for Registration
            </label>
            <select
              name="requireMinImages"
              value={settings.requireMinImages}
              onChange={handleInputChange}
              className="input-field"
            >
              <option value={3}>3 images (Minimum)</option>
              <option value={5}>5 images (Recommended)</option>
              <option value={7}>7 images (Maximum)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Camera Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Camera className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">Camera Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Camera Resolution
            </label>
            <select
              onChange={(e) => {
                const [width, height] = e.target.value.split('x').map(Number)
                setSettings(prev => ({
                  ...prev,
                  cameraWidth: width,
                  cameraHeight: height
                }))
              }}
              value={`${settings.cameraWidth}x${settings.cameraHeight}`}
              className="input-field"
            >
              {resolutionOptions.map(option => (
                <option key={option.label} value={`${option.width}x${option.height}`}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image Quality
            </label>
            <select
              name="cameraQuality"
              value={settings.cameraQuality}
              onChange={handleInputChange}
              className="input-field"
            >
              <option value={0.6}>Low (60%)</option>
              <option value={0.8}>Medium (80%)</option>
              <option value={0.9}>High (90%)</option>
              <option value={1.0}>Maximum (100%)</option>
            </select>
          </div>
        </div>

        {/* Camera Status */}
        {cameraInfo && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Camera Status</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <div>Available cameras: {cameraInfo.count}</div>
              <div>Status: {cameraInfo.available ? '✅ Available' : '❌ Not available'}</div>
              {cameraInfo.cameras.length > 0 && (
                <div>
                  Detected: {cameraInfo.cameras.map(cam => cam.label).join(', ')}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* UI Settings */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <SettingsIcon className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">User Interface</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Auto-hide Results
              </label>
              <p className="text-xs text-gray-500">
                Automatically hide recognition results after a few seconds
              </p>
            </div>
            <input
              type="checkbox"
              name="autoHideResults"
              checked={settings.autoHideResults}
              onChange={handleInputChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
          </div>

          {settings.autoHideResults && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Display Time (seconds)
              </label>
              <input
                type="number"
                name="resultDisplayTime"
                value={settings.resultDisplayTime / 1000}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  resultDisplayTime: parseInt(e.target.value) * 1000
                }))}
                min="1"
                max="10"
                className="input-field w-32"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Enable Sound Effects
              </label>
              <p className="text-xs text-gray-500">
                Play sounds for successful/failed recognition
              </p>
            </div>
            <input
              type="checkbox"
              name="enableSounds"
              checked={settings.enableSounds}
              onChange={handleInputChange}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Database className="w-5 h-5 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Backend Services</h4>
            <div className="space-y-1 text-gray-600">
              <div>AttendanceService: Port 5003</div>
              <div>Face Recognition: Facenet512</div>
              <div>Database: SQLite</div>
              <div>Frontend: React + Vite</div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-700 mb-2">Version Information</h4>
            <div className="space-y-1 text-gray-600">
              <div>System Version: 1.0.0</div>
              <div>Build Date: {new Date().toLocaleDateString()}</div>
              <div>Environment: Development</div>
              <div>Browser: {navigator.userAgent.split(' ')[0]}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-3">
        <Button
          variant="outline"
          onClick={handleReset}
          disabled={isLoading}
        >
          Reset to Defaults
        </Button>
        
        <Button
          onClick={handleSave}
          loading={isLoading}
          className="flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </Button>
      </div>

      {/* Toast Notifications */}
      {toast && (
        <Toast
          type={toast.type}
          title={toast.title}
          message={toast.message}
          isVisible={true}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  )
}