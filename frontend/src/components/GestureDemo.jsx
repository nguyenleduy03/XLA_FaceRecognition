import { useState, useEffect } from 'react'
import { Camera, ArrowLeft, ArrowRight, Play, Pause, Smile, Eye } from 'lucide-react'

/**
 * Gesture Control Demo
 * 
 * Demonstrates face gesture control for hands-free interaction
 */
function GestureDemo() {
  const [currentGesture, setCurrentGesture] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [gestureHistory, setGestureHistory] = useState([])
  
  // Gesture actions
  const gestureActions = {
    'blink': () => {
      console.log('📸 Blink detected - Taking screenshot')
      // Take screenshot action
      alert('Screenshot taken!')
    },
    
    'head_left': () => {
      console.log('◀️ Head left - Previous page')
      setCurrentPage(prev => Math.max(1, prev - 1))
    },
    
    'head_right': () => {
      console.log('▶️ Head right - Next page')
      setCurrentPage(prev => prev + 1)
    },
    
    'smile': () => {
      console.log('😊 Smile - Start/Resume')
      setIsPlaying(true)
    },
    
    'mouth_open': () => {
      console.log('⏸️ Mouth open - Pause')
      setIsPlaying(false)
    },
    
    'head_nod': () => {
      console.log('✅ Nod - Confirm')
      alert('Confirmed!')
    },
    
    'head_shake': () => {
      console.log('❌ Shake - Cancel')
      alert('Cancelled!')
    }
  }
  
  // Handle gesture detection
  const handleGesture = (gesture) => {
    setCurrentGesture(gesture)
    
    // Add to history
    setGestureHistory(prev => [
      { gesture, timestamp: Date.now() },
      ...prev.slice(0, 9) // Keep last 10
    ])
    
    // Execute action
    if (gestureActions[gesture]) {
      gestureActions[gesture]()
    }
    
    // Clear after 2 seconds
    setTimeout(() => setCurrentGesture(null), 2000)
  }
  
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white mb-4">
        🎮 Face Gesture Control Demo
      </h2>
      
      {/* Current State */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-700 rounded p-4">
          <div className="text-gray-400 text-sm mb-1">Current Page</div>
          <div className="text-3xl font-bold text-white">{currentPage}</div>
        </div>
        
        <div className="bg-gray-700 rounded p-4">
          <div className="text-gray-400 text-sm mb-1">Status</div>
          <div className="text-3xl font-bold text-white">
            {isPlaying ? '▶️ Playing' : '⏸️ Paused'}
          </div>
        </div>
      </div>
      
      {/* Current Gesture */}
      {currentGesture && (
        <div className="bg-green-600 text-white rounded-lg p-4 mb-6 animate-pulse">
          <div className="text-lg font-bold">
            Gesture Detected: {currentGesture.toUpperCase()}
          </div>
        </div>
      )}
      
      {/* Gesture Guide */}
      <div className="bg-gray-700 rounded-lg p-4 mb-6">
        <h3 className="text-white font-bold mb-3">Available Gestures:</h3>
        <div className="grid grid-cols-2 gap-3">
          <GestureCard 
            icon={<Eye className="w-5 h-5" />}
            gesture="Blink 2x"
            action="Take Screenshot"
          />
          <GestureCard 
            icon={<ArrowLeft className="w-5 h-5" />}
            gesture="Head Left"
            action="Previous Page"
          />
          <GestureCard 
            icon={<ArrowRight className="w-5 h-5" />}
            gesture="Head Right"
            action="Next Page"
          />
          <GestureCard 
            icon={<Smile className="w-5 h-5" />}
            gesture="Smile"
            action="Start/Resume"
          />
          <GestureCard 
            icon={<Pause className="w-5 h-5" />}
            gesture="Mouth Open"
            action="Pause"
          />
          <GestureCard 
            icon="✅"
            gesture="Nod"
            action="Confirm"
          />
          <GestureCard 
            icon="❌"
            gesture="Shake"
            action="Cancel"
          />
        </div>
      </div>
      
      {/* Gesture History */}
      <div className="bg-gray-700 rounded-lg p-4">
        <h3 className="text-white font-bold mb-3">Recent Gestures:</h3>
        <div className="space-y-2">
          {gestureHistory.length === 0 ? (
            <div className="text-gray-400 text-sm">No gestures detected yet</div>
          ) : (
            gestureHistory.map((item, index) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-white">{item.gesture}</span>
                <span className="text-gray-400">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Test Buttons (for demo without webcam) */}
      <div className="mt-6 pt-6 border-t border-gray-600">
        <div className="text-gray-400 text-sm mb-3">Test Gestures (Demo):</div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleGesture('blink')}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Blink
          </button>
          <button
            onClick={() => handleGesture('head_left')}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Head Left
          </button>
          <button
            onClick={() => handleGesture('head_right')}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Head Right
          </button>
          <button
            onClick={() => handleGesture('smile')}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Smile
          </button>
          <button
            onClick={() => handleGesture('mouth_open')}
            className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Mouth Open
          </button>
        </div>
      </div>
    </div>
  )
}

function GestureCard({ icon, gesture, action }) {
  return (
    <div className="bg-gray-600 rounded p-3">
      <div className="flex items-center gap-2 mb-1">
        {typeof icon === 'string' ? (
          <span className="text-xl">{icon}</span>
        ) : (
          <div className="text-blue-400">{icon}</div>
        )}
        <span className="text-white font-medium text-sm">{gesture}</span>
      </div>
      <div className="text-gray-300 text-xs">{action}</div>
    </div>
  )
}

export default GestureDemo
