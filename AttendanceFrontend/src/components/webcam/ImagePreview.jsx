import { useState } from 'react'
import { X, Download, RotateCcw } from 'lucide-react'
import Button from '../common/Button'

export default function ImagePreview({ 
  images = [], 
  onRemove, 
  onClear,
  maxImages = 7,
  showControls = true,
  className = ''
}) {
  const [selectedIndex, setSelectedIndex] = useState(null)

  const handleDownload = (imageBlob, index) => {
    const url = URL.createObjectURL(imageBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `capture_${index + 1}.jpg`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getImageUrl = (image) => {
    if (image instanceof Blob) {
      return URL.createObjectURL(image)
    }
    return image
  }

  if (images.length === 0) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="text-gray-400">
          <div className="text-lg font-medium mb-2">No images captured</div>
          <div className="text-sm">Use the camera to capture face images</div>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900">
            Captured Images ({images.length}/{maxImages})
          </h3>
          <p className="text-sm text-gray-500">
            {images.length >= 3 ? '✅ Ready for registration' : `Need ${3 - images.length} more images`}
          </p>
        </div>
        
        {showControls && images.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClear}
            className="flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Clear All</span>
          </Button>
        )}
      </div>

      {/* Image Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div
            key={index}
            className="relative group bg-gray-100 rounded-lg overflow-hidden aspect-square cursor-pointer hover:ring-2 hover:ring-primary-500 transition-all"
            onClick={() => setSelectedIndex(index)}
          >
            <img
              src={getImageUrl(image)}
              alt={`Capture ${index + 1}`}
              className="w-full h-full object-cover"
            />
            
            {/* Overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all" />
            
            {/* Controls */}
            {showControls && (
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex space-x-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDownload(image, index)
                    }}
                    className="p-1 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-75 transition-colors"
                  >
                    <Download className="w-3 h-3" />
                  </button>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemove && onRemove(index)
                    }}
                    className="p-1 bg-black bg-opacity-50 text-white rounded hover:bg-opacity-75 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
            
            {/* Image Number */}
            <div className="absolute bottom-2 left-2">
              <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                {index + 1}
              </span>
            </div>
          </div>
        ))}
        
        {/* Add More Placeholder */}
        {images.length < maxImages && (
          <div className="border-2 border-dashed border-gray-300 rounded-lg aspect-square flex items-center justify-center text-gray-400 hover:border-primary-400 hover:text-primary-600 transition-colors">
            <div className="text-center">
              <div className="text-2xl mb-1">+</div>
              <div className="text-xs">Add Image</div>
            </div>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Progress</span>
          <span>{Math.min(images.length, maxImages)}/{maxImages}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(images.length / maxImages) * 100}%` }}
          />
        </div>
      </div>

      {/* Image Modal */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
          onClick={() => setSelectedIndex(null)}
        >
          <div className="relative max-w-2xl max-h-[80vh]">
            <img
              src={getImageUrl(images[selectedIndex])}
              alt={`Capture ${selectedIndex + 1}`}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            
            <button
              onClick={() => setSelectedIndex(null)}
              className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-75 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}