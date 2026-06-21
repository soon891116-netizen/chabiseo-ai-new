import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import OverlayActionFooter from './OverlayActionFooter'
import OverlayHeader from './OverlayHeader'

interface GarageCarDeleteConfirmModalProps {
  open: boolean
  isSubmitting?: boolean
  onConfirm: () => void | Promise<void>
  onCancel: () => void
}

export default function GarageCarDeleteConfirmModal({
  open,
  isSubmitting = false,
  onConfirm,
  onCancel,
}: GarageCarDeleteConfirmModalProps) {
  useBodyScrollLock(open)

  if (!open) return null

  return (
    <div
      className="modal-overlay garage-delete-confirm-overlay"
      onClick={onCancel}
      role="presentation"
    >
      <div
        className="garage-delete-confirm-modal"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="garage-delete-confirm-title"
        aria-describedby="garage-delete-confirm-warning"
      >
        <OverlayHeader
          title={<span className="visually-hidden">차량 삭제 확인</span>}
          onClose={onCancel}
          className="garage-delete-confirm-header"
        />
        <span className="garage-delete-confirm-icon" aria-hidden="true">
          ⚠️
        </span>
        <p id="garage-delete-confirm-title" className="garage-delete-confirm-title">
          정말 삭제하시겠어요?
        </p>
        <p id="garage-delete-confirm-warning" className="garage-delete-confirm-warning">
          차량과 관련된 모든 정비/지출 데이터가 함께 삭제됩니다.
        </p>
        <OverlayActionFooter
          onCancel={onCancel}
          primaryLabel={isSubmitting ? '삭제 중…' : '확인'}
          onPrimary={() => void onConfirm()}
          cancelDisabled={isSubmitting}
          primaryDisabled={isSubmitting}
        />
      </div>
    </div>
  )
}
