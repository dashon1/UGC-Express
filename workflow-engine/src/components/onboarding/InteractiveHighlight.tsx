import { useEffect, useState } from 'react'

interface HighlightProps {
  targetSelector?: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  title: string
  description: string
  onNext?: () => void
  onSkip?: () => void
  showNext?: boolean
  showSkip?: boolean
  actionRequired?: boolean
  actionText?: string
}

export default function InteractiveHighlight({
  targetSelector,
  position = 'bottom',
  title,
  description,
  onNext,
  onSkip,
  showNext = true,
  showSkip = true,
  actionRequired = false,
  actionText
}: HighlightProps) {
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({})
  const [targetElement, setTargetElement] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (targetSelector) {
      const element = document.querySelector(targetSelector) as HTMLElement
      if (element) {
        setTargetElement(element)
        
        // Add highlight to target element
        element.style.position = 'relative'
        element.style.zIndex = '60'
        element.style.boxShadow = '0 0 0 4px rgba(168, 85, 247, 0.4)'
        element.style.borderRadius = '8px'
        element.style.transition = 'all 0.3s ease'
        
        // Calculate tooltip position
        const rect = element.getBoundingClientRect()
        const scrollY = window.scrollY
        const scrollX = window.scrollX
        
        let top = 0
        let left = 0
        
        switch (position) {
          case 'top':
            top = rect.top + scrollY - 20
            left = rect.left + scrollX + rect.width / 2
            break
          case 'bottom':
            top = rect.bottom + scrollY + 20
            left = rect.left + scrollX + rect.width / 2
            break
          case 'left':
            top = rect.top + scrollY + rect.height / 2
            left = rect.left + scrollX - 20
            break
          case 'right':
            top = rect.top + scrollY + rect.height / 2
            left = rect.right + scrollX + 20
            break
        }
        
        setTooltipStyle({
          position: 'absolute',
          top: `${top}px`,
          left: `${left}px`,
          transform: position === 'left' || position === 'right' 
            ? 'translate(-100%, -50%)' 
            : 'translate(-50%, 0)',
          zIndex: 61
        })

        // Scroll element into view
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }

    return () => {
      if (targetElement) {
        targetElement.style.position = ''
        targetElement.style.zIndex = ''
        targetElement.style.boxShadow = ''
      }
    }
  }, [targetSelector, position])

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        style={{ zIndex: 59 }}
        onClick={onSkip}
      />
      
      {/* Tooltip */}
      <div 
        className="bg-gray-800 rounded-xl p-6 shadow-2xl border border-purple-500 max-w-md"
        style={tooltipStyle}
      >
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-gray-300 mb-4">{description}</p>
        
        {actionRequired && actionText && (
          <div className="bg-purple-600/20 border border-purple-600/50 rounded-lg p-3 mb-4">
            <p className="text-purple-300 text-sm font-semibold">{actionText}</p>
          </div>
        )}
        
        <div className="flex items-center justify-between gap-3">
          {showSkip && (
            <button
              onClick={onSkip}
              className="text-gray-400 hover:text-white text-sm transition"
            >
              Skip Tutorial
            </button>
          )}
          {showNext && !actionRequired && (
            <button
              onClick={onNext}
              className="ml-auto px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-semibold"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </>
  )
}
