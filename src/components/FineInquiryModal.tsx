import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'

interface FineInquiryModalProps {
  open: boolean
  onClose: () => void
}

const FINE_INQUIRY_LINKS = [
  {
    id: 'efine',
    label: '경찰청 교통민원 (과태료 조회)',
    href: 'https://www.efine.go.kr',
    variant: 'primary' as const,
  },
  {
    id: 'hipass',
    label: '고속도로 미납 통행료 조회',
    href: 'https://www.hipass.co.kr',
    variant: 'secondary' as const,
  },
]

export default function FineInquiryModal({ open, onClose }: FineInquiryModalProps) {
  useBodyScrollLock(open)

  if (!open) return null

  return (
    <div className="modal-overlay emergency-help-overlay" onClick={onClose} role="presentation">
      <div
        className="emergency-help-modal fines-mode"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fine-inquiry-title"
      >
        <OverlayHeader
          leading={<span className="emergency-help-badge fines">미납/과태료</span>}
          title={
            <h3 id="fine-inquiry-title" className="overlay-header-title emergency-help-title fines">
              미납 내역 및 과태료 조회
            </h3>
          }
          onClose={onClose}
        />

        <p className="emergency-help-sub fines">
          조회하고 싶으신 항목을 선택하면 해당 서비스로 바로 이동합니다.
        </p>

        <div className="fine-inquiry-actions">
          {FINE_INQUIRY_LINKS.map((link) => (
            <a
              key={link.id}
              className={`fine-inquiry-link-btn ${link.variant}`}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
