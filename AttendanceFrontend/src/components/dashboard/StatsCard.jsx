import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  change = null,
  changeType = 'neutral', // 'positive' | 'negative' | 'neutral'
  subtitle = null,
  color = 'blue' // 'blue' | 'green' | 'red' | 'yellow' | 'purple'
}) {
  const colors = {
    blue: {
      bg: 'bg-blue-50',
      icon: 'text-blue-600',
      text: 'text-blue-900'
    },
    green: {
      bg: 'bg-green-50',
      icon: 'text-green-600',
      text: 'text-green-900'
    },
    red: {
      bg: 'bg-red-50',
      icon: 'text-red-600',
      text: 'text-red-900'
    },
    yellow: {
      bg: 'bg-yellow-50',
      icon: 'text-yellow-600',
      text: 'text-yellow-900'
    },
    purple: {
      bg: 'bg-purple-50',
      icon: 'text-purple-600',
      text: 'text-purple-900'
    }
  }

  const changeColors = {
    positive: 'text-green-600',
    negative: 'text-red-600',
    neutral: 'text-gray-600'
  }

  const ChangeIcon = changeType === 'positive' ? TrendingUp : 
                   changeType === 'negative' ? TrendingDown : Minus

  const colorScheme = colors[color]

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
          
          {change !== null && (
            <div className={`flex items-center mt-2 text-sm ${changeColors[changeType]}`}>
              <ChangeIcon className="w-4 h-4 mr-1" />
              <span>{change}</span>
            </div>
          )}
        </div>
        
        <div className={`p-3 rounded-full ${colorScheme.bg}`}>
          <Icon className={`w-6 h-6 ${colorScheme.icon}`} />
        </div>
      </div>
    </div>
  )
}