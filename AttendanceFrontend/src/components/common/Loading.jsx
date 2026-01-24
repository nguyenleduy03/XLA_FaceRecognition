import { Loader2 } from 'lucide-react'

export default function Loading({ 
  size = 'md', 
  text = 'Loading...', 
  className = '',
  overlay = false 
}) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  }

  const LoadingContent = () => (
    <div className={`flex flex-col items-center justify-center space-y-2 ${className}`}>
      <Loader2 className={`${sizes[size]} animate-spin text-primary-600`} />
      {text && (
        <p className="text-sm text-gray-600">{text}</p>
      )}
    </div>
  )

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-white bg-opacity-75 backdrop-blur-sm flex items-center justify-center z-50">
        <LoadingContent />
      </div>
    )
  }

  return <LoadingContent />
}

// Inline loading spinner
export function LoadingSpinner({ size = 'sm', className = '' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }

  return (
    <Loader2 className={`${sizes[size]} animate-spin ${className}`} />
  )
}

// Loading skeleton
export function LoadingSkeleton({ className = '', lines = 3 }) {
  return (
    <div className={`animate-pulse ${className}`}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className={`h-4 bg-gray-200 rounded mb-2 ${
            index === lines - 1 ? 'w-3/4' : 'w-full'
          }`}
        />
      ))}
    </div>
  )
}