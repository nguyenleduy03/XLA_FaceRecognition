import { useState } from 'react'
import Header from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import WebcamView from './components/webcam/WebcamView'
import ResultsPanel from './components/results/ResultsPanel'
import ControlPanel from './components/controls/ControlPanel'

function App() {
  const [isRecording, setIsRecording] = useState(false)
  const [analysisResults, setAnalysisResults] = useState(null)
  const [mode, setMode] = useState('realtime') // 'realtime' | 'upload'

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
            />

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
              {/* Webcam/Video View - Takes 2 columns */}
              <div className="lg:col-span-2">
                <WebcamView 
                  isRecording={isRecording}
                  mode={mode}
                  onAnalysisComplete={setAnalysisResults}
                />
              </div>

              {/* Results Panel - Takes 1 column */}
              <div className="lg:col-span-1">
                <ResultsPanel results={analysisResults} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
