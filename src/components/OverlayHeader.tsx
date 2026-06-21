import type { ReactNode } from 'react'
import OverlayCloseButton from './OverlayCloseButton'

interface OverlayHeaderProps {
  title: ReactNode
  titleId?: string
  onClose: () => void
  leading?: ReactNode
  className?: string
}

export default function OverlayHeader({
  title,
  titleId,
  onClose,
  leading,
  className,
}: OverlayHeaderProps) {
  return (
    <div className={`overlay-header ${className ?? ''}`.trim()}>
      <div className="overlay-header-main">
        {leading}
        {typeof title === 'string' ? (
          <h2 id={titleId} className="overlay-header-title">
            {title}
          </h2>
        ) : (
          title
        )}
      </div>
      <OverlayCloseButton onClick={onClose} />
    </div>
  )
}
