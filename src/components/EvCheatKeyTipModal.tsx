import type { Car } from '../types'
import InsurancePhoneConnectSection from './InsurancePhoneConnectSection'
import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { EV_CHEAT_KEY_TIPS, type EvCheatKeyTipId } from '../utils/evVehicle'

interface EvCheatKeyTipModalProps {
  open: boolean
  tipId: Exclude<EvCheatKeyTipId, 'charging-error'> | null
  car: Car | null
  onClose: () => void
  onNavigateMy: () => void
}

export default function EvCheatKeyTipModal({
  open,
  tipId,
  car,
  onClose,
  onNavigateMy,
}: EvCheatKeyTipModalProps) {
  useBodyScrollLock(open)

  if (!open || !tipId) return null

  const tip = EV_CHEAT_KEY_TIPS[tipId]
  const showInsuranceConnect = tipId === 'ev-fire'

  return (
    <div className="modal-overlay ev-tip-overlay" onClick={onClose} role="presentation">
      <div
        className="ev-tip-modal card help-guide-modal"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ev-tip-modal-title"
      >
        <OverlayHeader title={tip.title} titleId="ev-tip-modal-title" onClose={onClose} />
        <p className="ev-tip-summary">{tip.summary}</p>
        <ol className="ev-tip-steps">
          {tip.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        {showInsuranceConnect && (
          <InsurancePhoneConnectSection
            car={car}
            onNavigateMy={onNavigateMy}
            primaryLabel="보험사 전화 연결"
            className="ev-fire-insurance"
          />
        )}
      </div>
    </div>
  )
}
