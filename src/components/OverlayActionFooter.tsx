import type { ReactNode } from 'react'

interface OverlayActionFooterProps {
  onCancel: () => void
  primaryLabel: ReactNode
  primaryType?: 'button' | 'submit'
  onPrimary?: () => void
  cancelLabel?: string
  cancelDisabled?: boolean
  primaryDisabled?: boolean
  className?: string
}

export default function OverlayActionFooter({
  onCancel,
  primaryLabel,
  primaryType = 'button',
  onPrimary,
  cancelLabel = '취소',
  cancelDisabled = false,
  primaryDisabled = false,
  className,
}: OverlayActionFooterProps) {
  return (
    <div className={`overlay-action-footer ${className ?? ''}`.trim()}>
      <button
        type="button"
        className="btn overlay-cancel-btn"
        onClick={onCancel}
        disabled={cancelDisabled}
      >
        {cancelLabel}
      </button>
      <button
        type={primaryType}
        className="btn primary overlay-primary-btn"
        onClick={primaryType === 'button' ? onPrimary : undefined}
        disabled={primaryDisabled}
      >
        {primaryLabel}
      </button>
    </div>
  )
}
