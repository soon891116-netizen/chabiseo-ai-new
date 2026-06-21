interface OverlayCloseButtonProps {
  onClick: () => void
  className?: string
}

export default function OverlayCloseButton({ onClick, className }: OverlayCloseButtonProps) {
  return (
    <button
      type="button"
      className={`overlay-close-btn ${className ?? ''}`.trim()}
      onClick={onClick}
      aria-label="닫기"
    >
      ✕
    </button>
  )
}
