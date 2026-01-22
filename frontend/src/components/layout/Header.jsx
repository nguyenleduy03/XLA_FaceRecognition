import { Shield, Camera } from 'lucide-react'

export default function Header() {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">
                Face Recognition & Anti-Spoofing
              </h1>
              <p className="text-sm text-gray-400">
                Real-time facial analysis with liveness detection
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-gray-700/50 px-4 py-2 rounded-lg">
              <Camera className="w-4 h-4 text-green-400" />
              <span className="text-sm text-gray-300">Ready</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
