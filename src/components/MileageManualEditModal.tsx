import { useEffect, useState, type FormEvent } from 'react'
import OverlayActionFooter from './OverlayActionFooter'
import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { formatMileageInput, parseFormattedNumber } from '../utils/formatNumber'

interface MileageManualEditModalProps {
  open: boolean
  initialMileage: number
  onClose: () => void
  onSave: (mileage: number) => void
}

export default function MileageManualEditModal({
  open,
  initialMileage,
  onClose,
  onSave,
}: MileageManualEditModalProps) {
  const [input, setInput] = useState(() => formatMileageInput(initialMileage))
  const [error, setError] = useState<string | null>(null)

  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return
    setInput(formatMileageInput(initialMileage))
    setError(null)
  }, [open, initialMileage])

  if (!open) return null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsed = parseFormattedNumber(input)

    if (!Number.isFinite(parsed) || parsed < 0) {
      setError('주행거리를 올바르게 입력해 주세요.')
      return
    }

    onSave(parsed)
    onClose()
  }

  return (
    <div className="modal-overlay mileage-manual-edit-overlay" onClick={onClose} role="presentation">
      <div
        className="mileage-manual-edit-modal card"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mileage-manual-edit-title"
      >
        <OverlayHeader title="주행거리 수동 수정" titleId="mileage-manual-edit-title" onClose={onClose} />
        <p className="mileage-manual-edit-desc muted">
          자동 연동이 어려울 땐 직접 입력해 주셔도 괜찮아요. 입력하신 값으로 정비 일정을 바로 맞춰 드릴게요.
        </p>
        <form className="mileage-manual-edit-form" onSubmit={handleSubmit}>
          <label className="mileage-manual-edit-field">
            <span>현재 주행거리 (km)</span>
            <input
              type="text"
              inputMode="numeric"
              className="mileage-manual-edit-input inline-input mileage-sync-input font-numeric"
              value={input}
              onChange={(event) => {
                const digits = event.target.value.replace(/[^\d]/g, '')
                setInput(digits ? formatMileageInput(Number(digits)) : '')
                setError(null)
              }}
              placeholder="예: 90,000"
              autoFocus
            />
          </label>
          {error && <p className="mileage-manual-edit-error">{error}</p>}
          <OverlayActionFooter
            onCancel={onClose}
            primaryLabel="저장하기"
            primaryType="submit"
          />
        </form>
      </div>
    </div>
  )
}
