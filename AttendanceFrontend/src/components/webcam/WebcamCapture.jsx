import { useState, useEffect } from 'react'
import { Camera, CameraOff, Loader2 } from 'lucide-react'
import { useWebcam } from '../../hooks/useWebcam'
import Button from '../common/Button'
import Alert from '../common/Alert'

export default function WebcamCapture({ 
  onCapture, 
  autoStart = false,
  showControls = true,
  className = '',
  aspectRatio = '4:3' // '4:3' | '16:9' | 'square'
}) {
  const { 
    videoRef, 
    isActive, 
    isLoading, 
    error, 
    startWebcam, 
    stopWebcam, 
    captureImage 
  } = useWebcam(autoStart)
  
  const [isCapturing, setIsCapturing] = useState(false)

  const handleCapture = async () => {
    if (!isActive) return

    setIsCapturing(true)
    try {
      const imageBlob = await captureImage()
      if (onCapture) {
        onCapture(imageBlob)
      }
    } catch (err) {
      console.error('Capture failed:', err)
    } finally {
      setIsCapturing(false)
    }
  }

  const aspectRatioClasses = {
    '4:3': 'aspect-[4/3]',
    '16:9': 'aspect-video',
    'square': 'aspect-square'
  }

  return (
    <div className={`webcam-container ${className}`}>
      {/* Video Container */}
      <div className={`relative bg-gray-900 rounded-lg overflow-hidden ${aspectRatioClasses[aspectRatio]}`}>
        {/* Video Element */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover"
        />

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center">
            <div className="text-center text-white">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
              <p className="text-sm">Starting camera...</p>
            </div>
          </div>
        )}

        {/* No Camera State */}
        {!isActive && !isLoading && (
          <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <CameraOff className="w-12 h-12 mx-auto mb-4" />
              <p className="text-lg font-medium mb-2">Camera Off</p>
              <p className="text-sm">Click start to begin</p>
            </div>
          </div>
        )}

        {/* Capture Loading */}
        {isCapturing && (
          <div className="absolute inset-0 bg-white bg-opacity-20 flex items-center justify-center">
            <div className="bg-black bg-opacity-50 rounded-lg p-4">
              <Loader2 className="w-6 h-6 animate-spin text-white mx-auto" />
            </div>
          </div>
        )}

        {/* Status Indicator */}
        {isActive && (
          <div className="absolute top-4 left-4">
            <div className="flex items-center space-x-2 bg-black bg-opacity-50 rounded-full px-3 py-1">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-white text-xs font-medium">LIVE</span>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mt-4">
          <Alert
            type="error"
            title="Camera Error"
            message={error}
            dismissible={true}
          />
        </div>
      )}

      {/* Controls */}
      {showControls && (
        <div className="mt-4 flex items-center justify-center space-x-3">
          {!isActive ? (
            <Button
              onClick={startWebcam}
              loading={isLoading}
              className="flex items-center space-x-2"
            >
              <Camera className="w-4 h-4" />
              <span>Start Camera</span>
            </Button>
          ) : (
            <>
              <Button
                onClick={handleCapture}
                loading={isCapturing}
                disabled={!isActive}
                className="flex items-center space-x-2"
              >
                <Camera className="w-4 h-4" />
                <span>Capture</span>
              </Button>
              
              <Button
                variant="secondary"
                onClick={stopWebcam}
                className="flex items-center space-x-2"
              >
                <CameraOff className="w-4 h-4" />
                <span>Stop</span>
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  )
}