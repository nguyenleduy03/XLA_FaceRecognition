import { useState, useEffect } from 'react'
import { Clock, User, CheckCircle, XCircle, Camera, Loader2 } from 'lucide-react'
import Button from '../common/Button'
import Alert from '../common/Alert'
import WebcamCapture from '../webcam/WebcamCapture'
import { useAttendance } from '../../hooks/useAttendance'
import { formatDateTime, formatConfidence, getConfidenceColor } from '../../utils/helpers'

export default function CheckInOut() {
  const [mode, setMode] = useState('checkin') // 'checkin' | 'checkout' | 'recognize'
  const [showWebcam, setShowWebcam] = useState(false)
  const [lastResult, setLastResult] = useState(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  const { isProcessing, recognizeFace, checkIn, checkOut, clearResults } = useAttendance()

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleCapture = async (imageBlob) => {
    try {
      let result
      
      switch (mode) {
        case 'recognize':
          result = await recognizeFace(imageBlob)
          break
        case 'checkin':
          result = await checkIn(imageBlob)
          break
        case 'checkout':
          result = await checkOut(imageBlob)
          break
        default:
          return
      }
      
      setLastResult(result)
      
      // Don't auto-hide webcam, let user decide
      // Keep results visible for user to see
      
    } catch (error) {
      console.error('Action failed:', error)
    }
  }

  const handleStartAction = (actionMode) => {
    setMode(actionMode)
    setShowWebcam(true)
    clearResults()
    setLastResult(null)
  }

  const handleStop = () => {
    setShowWebcam(false)
    clearResults()
    setLastResult(null)
  }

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
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Attendance System</h2>
        <div className="text-lg text-gray-600">
          <div className="font-medium">{formatTime(currentTime)}</div>
          <div className="text-sm">{formatDate(currentTime)}</div>
        </div>
      </div>

      {/* Action Buttons */}
      {!showWebcam && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Button
            onClick={() => handleStartAction('checkin')}
            size="lg"
            className="h-24 flex flex-col items-center justify-center space-y-2 bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="w-8 h-8" />
            <span className="text-lg font-medium">Check In</span>
            <span className="text-sm opacity-90">Start your day</span>
          </Button>

          <Button
            onClick={() => handleStartAction('checkout')}
            size="lg"
            variant="danger"
            className="h-24 flex flex-col items-center justify-center space-y-2"
          >
            <XCircle className="w-8 h-8" />
            <span className="text-lg font-medium">Check Out</span>
            <span className="text-sm opacity-90">End your day</span>
          </Button>

          <Button
            onClick={() => handleStartAction('recognize')}
            size="lg"
            variant="outline"
            className="h-24 flex flex-col items-center justify-center space-y-2"
          >
            <User className="w-8 h-8" />
            <span className="text-lg font-medium">Recognize</span>
            <span className="text-sm opacity-75">Identify only</span>
          </Button>
        </div>
      )}

      {/* Webcam Section */}
      {showWebcam && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              {mode === 'checkin' && '✅ Check In Process'}
              {mode === 'checkout' && '❌ Check Out Process'}
              {mode === 'recognize' && '👤 Face Recognition'}
            </h3>
            
            <Button
              variant="outline"
              size="sm"
              onClick={handleStop}
              disabled={isProcessing}
            >
              Cancel
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Webcam */}
            <div>
              <WebcamCapture
                onCapture={handleCapture}
                autoStart={true}
                aspectRatio="4:3"
                showControls={false}
              />
              
              <div className="mt-4 text-center space-y-2">
                <Button
                  onClick={() => {
                    // Trigger capture from webcam
                    const video = document.querySelector('video')
                    if (video) {
                      const canvas = document.createElement('canvas')
                      const ctx = canvas.getContext('2d')
                      canvas.width = video.videoWidth
                      canvas.height = video.videoHeight
                      ctx.drawImage(video, 0, 0)
                      canvas.toBlob(handleCapture, 'image/jpeg', 0.8)
                    }
                  }}
                  loading={isProcessing}
                  size="lg"
                  className="w-full"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  {mode === 'checkin' && 'Capture for Check In'}
                  {mode === 'checkout' && 'Capture for Check Out'}
                  {mode === 'recognize' && 'Recognize Face'}
                </Button>
                
                {lastResult && (
                  <Button
                    onClick={() => setLastResult(null)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Clear Results
                  </Button>
                )}
              </div>
            </div>

            {/* Instructions & Results */}
            <div className="space-y-4">
              {/* Instructions */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">Instructions</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Position your face in the center of the camera</li>
                  <li>• Look directly at the camera</li>
                  <li>• Ensure good lighting on your face</li>
                  <li>• Remove glasses or masks if possible</li>
                  <li>• Click capture when ready</li>
                </ul>
              </div>

              {/* Processing */}
              {isProcessing && (
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-2" />
                  <p className="text-gray-600">Processing face recognition...</p>
                </div>
              )}

              {/* Results */}
              {lastResult && (
                <div className="space-y-4">
                  {/* Recognition Result */}
                  {lastResult.recognized && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-green-900">Face Recognized</span>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="text-gray-600">Name: </span>
                          <span className="font-medium">{lastResult.name}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">ID: </span>
                          <span className="font-medium">{lastResult.employee_id}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Confidence: </span>
                          <span className={`font-medium ${getConfidenceColor(lastResult.confidence)}`}>
                            {formatConfidence(lastResult.similarity)}
                          </span>
                        </div>
                        {lastResult.department && (
                          <div>
                            <span className="text-gray-600">Department: </span>
                            <span className="font-medium">{lastResult.department}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Attendance Result */}
                  {lastResult.success && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-green-900">
                          {mode === 'checkin' ? 'Check In Successful' : 'Check Out Successful'}
                        </span>
                      </div>
                      
                      <div className="text-sm text-green-800">
                        <div>Time: {formatDateTime(lastResult.timestamp).full}</div>
                        {lastResult.message && (
                          <div className="mt-1">{lastResult.message}</div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Error Result */}
                  {(!lastResult.recognized && !lastResult.success) && (
                    <Alert
                      type="error"
                      title="Recognition Failed"
                      message={lastResult.message || 'Face not recognized. Please try again.'}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      {!showWebcam && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <Clock className="w-8 h-8 text-primary-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">--</div>
            <div className="text-sm text-gray-600">Today's Hours</div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">--</div>
            <div className="text-sm text-gray-600">Check Ins</div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <XCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">--</div>
            <div className="text-sm text-gray-600">Check Outs</div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-center">
            <User className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">--</div>
            <div className="text-sm text-gray-600">Present Now</div>
          </div>
        </div>
      )}
    </div>
  )
}