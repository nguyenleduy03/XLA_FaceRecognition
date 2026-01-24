import { useState } from 'react'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import WebcamView from './components/webcam/WebcamView'
import ResultsPanel from './components/results/ResultsPanel'
import ControlPanel from './components/controls/ControlPanel'
import LandmarkMetrics from './components/results/LandmarkMetrics'
import LandmarkVisualization from './components/results/LandmarkVisualization'
import DinoGame from './components/games/DinoGame'

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [analysisResults, setAnalysisResults] = useState(null)
  const [mode, setMode] = useState('realtime') // 'realtime' | 'upload' | 'game'
  const [showLandmarks, setShowLandmarks] = useState(false)
  const [landmarkMetrics, setLandmarkMetrics] = useState(null)
  const [landmarkData, setLandmarkData] = useState(null) // Full landmark data for visualization
  const [triggerLandmarkDetection, setTriggerLandmarkDetection] = useState(0)
  const [landmarkMethod, setLandmarkMethod] = useState('mediapipe') // 'mediapipe' | 'insightface'
  const [triggerAnalysis, setTriggerAnalysis] = useState(0)

  const handleDetectLandmarks = () => {
    console.log('📸 App: Triggering landmark detection...')
    setTriggerLandmarkDetection(prev => prev + 1) // Increment to trigger
  }

  const handleLandmarkData = (data) => {
    // Store full landmark data for visualization
    setLandmarkData(data)
    // Also extract metrics if available
    if (data && data.metrics) {
      setLandmarkMetrics(data.metrics)
    }
  }

  const handleCaptureAnalysis = () => {
    console.log('📸 App: Triggering face analysis...')
    setTriggerAnalysis(prev => prev + 1) // Increment to trigger
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      
      <div className="flex">
        <Sidebar mode={mode} setMode={setMode} />
        
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            {/* Control Panel */}
            <ControlPanel 
              isRecording={isRecording}
              setIsRecording={setIsRecording}
              mode={mode}
              showLandmarks={showLandmarks}
              setShowLandmarks={setShowLandmarks}
              onDetectLandmarks={handleDetectLandmarks}
              onCaptureAnalysis={handleCaptureAnalysis}
              landmarkMethod={landmarkMethod}
              setLandmarkMethod={setLandmarkMethod}
            />

            {/* Main Content - Conditional based on mode */}
            {mode === 'game' ? (
              /* Game Mode */
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                {/* Left: Webcam (smaller) */}
                <div>
                  <WebcamView 
                    isRecording={true}
                    mode={mode}
                    onAnalysisComplete={setAnalysisResults}
                    showLandmarks={showLandmarks}
                    onLandmarkMetrics={handleLandmarkData}
                    triggerLandmarkDetection={triggerLandmarkDetection}
                    triggerAnalysis={triggerAnalysis}
                    landmarkMethod={landmarkMethod}
                    drawLandmarks={false}
                  />
                  
                  {/* Game Mode Info */}
                  <div className="mt-4 bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-2">🎮 Game Mode Active</div>
                    <div className="text-xs text-gray-500">
                      Landmarks: {showLandmarks ? '✅ Detecting' : '❌ OFF'}<br />
                      Drawing: ❌ Disabled (for performance)
                    </div>
                  </div>
                </div>
                
                {/* Right: Game (larger) */}
                <div className="lg:col-span-2">
                  <DinoGame 
                    landmarkData={landmarkData}
                    emotionData={analysisResults?.analysis?.emotion}
                  />
                </div>
              </div>
            ) : (
              /* Normal Mode */
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                {/* Left Column: Webcam */}
                <div>
                  <WebcamView 
                    isRecording={isRecording}
                    mode={mode}
                    onAnalysisComplete={setAnalysisResults}
                    showLandmarks={showLandmarks}
                    onLandmarkMetrics={handleLandmarkData}
                    triggerLandmarkDetection={triggerLandmarkDetection}
                    triggerAnalysis={triggerAnalysis}
                    landmarkMethod={landmarkMethod}
                  />
                </div>

                {/* Right Column: Results and Landmark Visualization */}
                <div className="space-y-4">
                  <ResultsPanel results={analysisResults} />
                  {showLandmarks && (
                    <>
                      <LandmarkVisualization 
                        landmarks={landmarkData} 
                        method={landmarkMethod}
                      />
                      <LandmarkMetrics metrics={landmarkMetrics} />
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
