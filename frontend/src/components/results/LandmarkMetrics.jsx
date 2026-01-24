import { Compass, Eye, Ruler, User } from 'lucide-react'

/**
 * LandmarkMetrics Component
 * 
 * Display additional metrics from landmark detection:
 * - Face orientation (yaw, pitch, roll)
 * - Eye distance
 * - Age and Gender (InsightFace only)
 * 
 * These metrics are useful for:
 * - Anti-spoofing: Detect head movement (3D vs 2D)
 * - Face alignment: Normalize face pose
 * - Quality assessment: Check if face is properly positioned
 */
export default function LandmarkMetrics({ metrics }) {
  if (!metrics) return null

  const { eye_distance, face_orientation, age, gender, total_landmarks_2d, total_landmarks_3d } = metrics

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl border border-gray-700 p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Compass className="w-5 h-5 text-cyan-400" />
        <h3 className="font-semibold text-white">Landmark Metrics</h3>
      </div>

      <div className="space-y-4">
        {/* Age and Gender (InsightFace) */}
        {(age || gender) && (
          <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-3">
            <div className="flex items-center space-x-2 mb-2">
              <User className="w-4 h-4 text-green-400" />
              <span className="text-gray-400 text-sm">Attributes (InsightFace)</span>
            </div>
            <div className="flex items-center space-x-4">
              {age && (
                <div>
                  <div className="text-xs text-gray-400">Age</div>
                  <div className="text-2xl font-bold text-green-400">{age}</div>
                </div>
              )}
              {gender && (
                <div>
                  <div className="text-xs text-gray-400">Gender</div>
                  <div className="text-lg font-semibold text-green-400">{gender}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Landmark Count */}
        {(total_landmarks_2d || total_landmarks_3d) && (
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Ruler className="w-4 h-4 text-yellow-400" />
              <span className="text-gray-400 text-sm">Landmarks Detected</span>
            </div>
            <div className="flex items-center space-x-4">
              {total_landmarks_2d && (
                <div>
                  <div className="text-xs text-gray-400">2D Points</div>
                  <div className="text-xl font-bold text-yellow-400">{total_landmarks_2d}</div>
                </div>
              )}
              {total_landmarks_3d && (
                <div>
                  <div className="text-xs text-gray-400">3D Points</div>
                  <div className="text-xl font-bold text-yellow-400">{total_landmarks_3d}</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Eye Distance */}
        {eye_distance && (
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Eye className="w-4 h-4 text-blue-400" />
              <span className="text-gray-400 text-sm">Inter-Eye Distance</span>
            </div>
            <div className="text-2xl font-bold text-blue-400">
              {eye_distance.toFixed(1)} px
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Used for face normalization and scale estimation
            </p>
          </div>
        )}

        {/* Face Orientation */}
        {face_orientation && (
          <div className="pt-4 border-t border-gray-700">
            <div className="flex items-center space-x-2 mb-3">
              <Compass className="w-4 h-4 text-cyan-400" />
              <span className="text-gray-400 text-sm">Face Orientation</span>
            </div>

            <div className="space-y-2">
              {/* Yaw (Left-Right) */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Yaw (Left-Right)</span>
                  <span>{face_orientation.yaw.toFixed(1)}°</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 relative">
                  <div 
                    className="absolute h-2 w-1 bg-cyan-500 rounded-full"
                    style={{ 
                      left: `${50 + (face_orientation.yaw / 2)}%`,
                      transform: 'translateX(-50%)'
                    }}
                  ></div>
                </div>
              </div>

              {/* Pitch (Up-Down) */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Pitch (Up-Down)</span>
                  <span>{face_orientation.pitch.toFixed(1)}°</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 relative">
                  <div 
                    className="absolute h-2 w-1 bg-purple-500 rounded-full"
                    style={{ 
                      left: `${50 + (face_orientation.pitch / 2)}%`,
                      transform: 'translateX(-50%)'
                    }}
                  ></div>
                </div>
              </div>

              {/* Roll (Tilt) */}
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Roll (Tilt)</span>
                  <span>{face_orientation.roll.toFixed(1)}°</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 relative">
                  <div 
                    className="absolute h-2 w-1 bg-pink-500 rounded-full"
                    style={{ 
                      left: `${50 + (face_orientation.roll / 2)}%`,
                      transform: 'translateX(-50%)'
                    }}
                  ></div>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-3">
              💡 Head movement helps detect 2D spoofing attacks
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
