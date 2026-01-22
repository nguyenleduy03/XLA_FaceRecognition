import { useRef, useState, useCallback, useEffect } from 'react'
import Webcam from 'react-webcam'
import { Camera, AlertTriangle } from 'lucide-react'
import { captureAndAnalyze } from '../../services/api'

export default function WebcamView({ isRecording, mode, onAnalysisComplete }) {
  const webcamRef = useRef(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState(null)
  const intervalRef = useRef(null)

  const processFrame = useCallback(async () => {
    if (!webcamRef.current || isProcessing) return

    try {
      setIsProcessing(true)
      const imageSrc = webcamRef.current.getScreenshot()
      
      if (imageSrc) {
        // Validate image size
        const blob = await fetch(imageSrc).then(r => r.blob())
        
        // Check if image is too small or too large
        if (blob.size < 10000) {
          throw new Error('Image too small - check camera')
        }
        if (blob.size > 5000000) {
          throw new Error('Image too large - reduce quality')
        }
        
        const result = await captureAndAnalyze(imageSrc)
        onAnalysisComplete(result)
        setError(null) // Clear error on success
      }
    } catch (err) {
      console.error('Analysis error:', err)
      setError(err.message)
    } finally {
      setIsProcessing(false)
    }
  }, [isProcessing, onAnalysisComplete])

  useEffect(() => {
    if (isRecording && mode === 'realtime') {
      // Process frame every 2 seconds
      intervalRef.current = setInterval(processFrame, 2000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRecording, mode, processFrame])

  if (mode === 'upload') {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-8">
        <div className="text-center">
          <Camera className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Upload Mode</h3>
          <p className="text-gray-400 mb-4">Upload a video or image for analysis</p>
          <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
            Choose File
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Camera className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">Live Camera Feed</h2>
        </div>
        {isRecording && (
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-red-400">Recording</span>
          </div>
        )}
      </div>

      {/* Webcam Container */}
      <div className="relative aspect-video bg-gray-900">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          screenshotQuality={0.95}
          className="w-full h-full object-cover"
          videoConstraints={{
            width: 1280,
            height: 720,
            facingMode: "user"
          }}
        />

        {/* Processing Overlay */}
        {isProcessing && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-gray-800 px-6 py-3 rounded-lg flex items-center space-x-3">
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-white">Analyzing...</span>
            </div>
          </div>
        )}

        {/* Error Overlay */}
        {error && (
          <div className="absolute top-4 left-4 right-4 bg-red-500/90 backdrop-blur-sm px-4 py-3 rounded-lg flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-white" />
            <span className="text-white text-sm">{error}</span>
          </div>
        )}

        {/* Overlay Info */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <div className="bg-gray-900/80 backdrop-blur-sm px-4 py-2 rounded-lg">
            <div className="text-xs text-gray-400">Resolution</div>
            <div className="text-sm text-white font-mono">1280 x 720</div>
          </div>
          
          {isRecording && (
            <div className="bg-gray-900/80 backdrop-blur-sm px-4 py-2 rounded-lg">
              <div className="text-xs text-gray-400">Status</div>
              <div className="text-sm text-green-400 font-semibold">Active</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
