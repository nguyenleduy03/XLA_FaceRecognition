import { Shield, ShieldAlert, Smile, User, Calendar, Activity } from 'lucide-react'
import EmotionChart from './EmotionChart'

export default function ResultsPanel({ results }) {
  if (!results) {
    return (
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
        <div className="text-center text-gray-500">
          <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Waiting for analysis...</p>
          <p className="text-xs mt-2 opacity-75">Start recording to see results</p>
        </div>
      </div>
    )
  }

  const isReal = results.anti_spoof?.label === 'REAL'
  const StatusIcon = isReal ? Shield : ShieldAlert

  return (
    <div className="space-y-4">
      {/* Anti-Spoofing Status */}
      <div className={`rounded-xl border p-6 ${
        isReal 
          ? 'bg-green-500/10 border-green-500/50' 
          : 'bg-red-500/10 border-red-500/50'
      }`}>
        <div className="flex items-center space-x-3 mb-4">
          <StatusIcon className={`w-6 h-6 ${isReal ? 'text-green-400' : 'text-red-400'}`} />
          <div>
            <h3 className="font-semibold text-white">Liveness Detection</h3>
            <p className="text-xs text-gray-400">Anti-spoofing check</p>
          </div>
        </div>
        
        <div className={`text-2xl font-bold ${isReal ? 'text-green-400' : 'text-red-400'}`}>
          {isReal ? 'REAL PERSON' : 'SPOOF DETECTED'}
        </div>
        
        {results.anti_spoof?.confidence && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Confidence</span>
              <span>{(results.anti_spoof.confidence * 100).toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${isReal ? 'bg-green-500' : 'bg-red-500'}`}
                style={{ width: `${results.anti_spoof.confidence * 100}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Facial Analysis - Only show if REAL */}
      {isReal && results.analysis && (
        <>
          {/* Emotion */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Smile className="w-5 h-5 text-purple-400" />
              <h3 className="font-semibold text-white">Emotion</h3>
            </div>
            
            <div className="text-2xl font-bold text-purple-400 mb-4 capitalize">
              {results.analysis.dominant_emotion}
            </div>

            <EmotionChart emotions={results.analysis.emotion} />
          </div>

          {/* Demographics */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <User className="w-5 h-5 text-blue-400" />
              <h3 className="font-semibold text-white">Demographics</h3>
            </div>

            <div className="space-y-4">
              {/* Gender */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400 text-sm">Gender</span>
                  <span className="text-white font-semibold">
                    {results.analysis.dominant_gender}
                  </span>
                </div>
                {results.analysis.gender && (
                  <div className="space-y-1">
                    {Object.entries(results.analysis.gender).map(([gender, score]) => (
                      <div key={gender}>
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                          <span>{gender}</span>
                          <span>{score.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-700 rounded-full h-1.5">
                          <div 
                            className="h-1.5 rounded-full bg-blue-500"
                            style={{ width: `${score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Age */}
              {results.analysis.age && (
                <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                  <span className="text-gray-400 text-sm">Age</span>
                  <span className="text-white font-semibold text-lg">
                    {results.analysis.age} years
                  </span>
                </div>
              )}

              {/* Race */}
              {results.analysis.dominant_race && (
                <div className="pt-2 border-t border-gray-700">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-400 text-sm">Ethnicity</span>
                    <span className="text-white font-semibold capitalize">
                      {results.analysis.dominant_race}
                    </span>
                  </div>
                  {results.analysis.race && (
                    <div className="space-y-1 mt-2">
                      {Object.entries(results.analysis.race)
                        .sort(([, a], [, b]) => b - a)
                        .slice(0, 3)
                        .map(([race, score]) => (
                          <div key={race}>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                              <span className="capitalize">{race}</span>
                              <span>{score.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-1.5">
                              <div 
                                className="h-1.5 rounded-full bg-cyan-500"
                                style={{ width: `${score}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Timestamp */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-4">
            <div className="flex items-center space-x-2 text-gray-400 text-xs">
              <Calendar className="w-4 h-4" />
              <span>Last updated: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
