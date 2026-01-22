import { Play, Pause, Camera, Download, Settings } from 'lucide-react'

export default function ControlPanel({ isRecording, setIsRecording, mode }) {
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
          >
            {isRecording ? (
              <>
                <Pause className="w-5 h-5" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                <span>Start Analysis</span>
              </>
            )}
          </button>

          {mode === 'realtime' && (
            <button className="flex items-center space-x-2 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors">
              <Camera className="w-5 h-5" />
              <span>Capture</span>
            </button>
          )}
        </div>

        {/* Right: Secondary Controls */}
        <div className="flex items-center space-x-3">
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
