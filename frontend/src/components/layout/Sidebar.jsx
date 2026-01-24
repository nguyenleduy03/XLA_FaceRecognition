import { Video, Upload, Settings, Info, BarChart3, Gamepad2, UserCheck } from 'lucide-react'

export default function Sidebar({ mode, setMode }) {
  const menuItems = [
    { id: 'realtime', icon: Video, label: 'Realtime', description: 'Live webcam' },
    { id: 'attendance', icon: UserCheck, label: 'Attendance', description: 'Face recognition' },
    { id: 'game', icon: Gamepad2, label: 'Game', description: 'Face control' },
    { id: 'upload', icon: Upload, label: 'Upload', description: 'Video/Image' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics', description: 'Statistics' },
    { id: 'settings', icon: Settings, label: 'Settings', description: 'Configure' },
    { id: 'about', icon: Info, label: 'About', description: 'Information' },
  ]

  return (
    <aside className="w-64 bg-gray-800/30 backdrop-blur-sm border-r border-gray-700 min-h-screen p-4">
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = mode === item.id
          
          return (
            <button
              key={item.id}
              onClick={() => setMode(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <div className="text-left">
                <div className="font-medium">{item.label}</div>
                <div className="text-xs opacity-75">{item.description}</div>
              </div>
            </button>
          )
        })}
      </nav>

      {/* Status Info */}
      <div className="mt-8 p-4 bg-gray-700/30 rounded-lg border border-gray-600">
        <h3 className="text-sm font-semibold text-gray-300 mb-2">System Status</h3>
        <div className="space-y-2 text-xs text-gray-400">
          <div className="flex justify-between">
            <span>Backend:</span>
            <span className="text-green-400">Connected</span>
          </div>
          <div className="flex justify-between">
            <span>Models:</span>
            <span className="text-green-400">Loaded</span>
          </div>
          <div className="flex justify-between">
            <span>Camera:</span>
            <span className="text-yellow-400">Standby</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
