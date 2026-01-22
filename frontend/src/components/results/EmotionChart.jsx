export default function EmotionChart({ emotions }) {
  if (!emotions) return null

  const emotionColors = {
    happy: 'bg-yellow-500',
    sad: 'bg-blue-500',
    angry: 'bg-red-500',
    surprise: 'bg-purple-500',
    fear: 'bg-orange-500',
    disgust: 'bg-green-500',
    neutral: 'bg-gray-500'
  }

  const sortedEmotions = Object.entries(emotions)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  return (
    <div className="space-y-2">
      {sortedEmotions.map(([emotion, score]) => (
        <div key={emotion}>
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span className="capitalize">{emotion}</span>
            <span>{score.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className={`h-2 rounded-full ${emotionColors[emotion] || 'bg-gray-500'}`}
              style={{ width: `${score}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  )
}
