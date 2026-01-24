import { Play, Pause, Camera, Download, Settings, Eye, EyeOff } from 'lucide-react'

export default function ControlPanel({ isRecording, setIsRecording, mode, showLandmarks, setShowLandmarks, onDetectLandmarks, onCaptureAnalysis, landmarkMethod, setLandmarkMethod }) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
      <div className="flex items-center justify-between">
        {/* Left: Main Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-semibold transition-all ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
            title="Toggle recording state (does not trigger analysis)"
          >
            {isRecording ? (
              <>
                <Pause className="w-5 h-5" />
                <span>Stop Recording</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                <span>Start Recording</span>
              </>
            )}
          </button>

          {mode === 'realtime' && (
            <button 
              onClick={() => {
                console.log('📸 Capture button clicked!')
                if (onCaptureAnalysis) {
                  onCaptureAnalysis()
                }
              }}
              className="flex items-center space-x-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              title="Capture and Analyze Frame"
            >
              <Camera className="w-5 h-5" />
              <span>Capture</span>
            </button>
          )}
        </div>

        {/* Right: Secondary Controls */}
        <div className="flex items-center space-x-3">
          {/* Landmark Method Selector */}
          <select
            value={landmarkMethod}
            onChange={(e) => setLandmarkMethod(e.target.value)}
            className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
            title="Select Landmark Detection Method"
          >
            <option value="mediapipe">MediaPipe (468 pts)</option>
            <option value="insightface">InsightFace (106+68 pts + Age/Gender)</option>
          </select>

          <button 
            onClick={() => {
              console.log('🔘 Toggle Landmarks display:', showLandmarks, '→', !showLandmarks)
              setShowLandmarks(!showLandmarks)
            }}
            className={`flex items-center space-x-2 px-4 py-3 rounded-lg transition-colors ${
              showLandmarks
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
            title="Toggle Landmarks Display"
          >
            {showLandmarks ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            <span className="text-sm">Show {showLandmarks ? '(ON)' : '(OFF)'}</span>
          </button>
          
          <button 
            onClick={() => {
              console.log('🎯 Detect Landmarks button clicked!')
              if (onDetectLandmarks) {
                onDetectLandmarks()
              }
            }}
            className="flex items-center space-x-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            title="Detect Landmarks Now"
          >
            <Camera className="w-5 h-5" />
            <span className="text-sm">Detect</span>
          </button>
          <button className="p-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors">
            <Download className="w-5 h-5" />
          </button>
          <button className="p-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-6">
            <div>
              <span className="text-gray-400">Mode:</span>
              <span className="ml-2 text-white font-semibold capitalize">{mode}</span>
            </div>
            <div>
              <span className="text-gray-400">Status:</span>
              <span className={`ml-2 font-semibold ${
                isRecording ? 'text-green-400' : 'text-gray-400'
              }`}>
                {isRecording ? 'Active' : 'Standby'}
              </span>
            </div>
          </div>

          <div className="text-gray-400">
            <span>FPS: </span>
            <span className="text-white font-mono">30</span>
          </div>
        </div>
      </div>
    </div>
  )
}
