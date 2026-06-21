import { useEffect, useState } from 'react'
import type { Car } from '../types'
import InsurancePhoneConnectSection from './InsurancePhoneConnectSection'
import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import {
  EV_CHARGING_ERROR_STEPS,
  type EvChargingErrorStepId,
} from '../utils/evVehicle'

interface EvChargingErrorModalProps {
  open: boolean
  car: Car | null
  onClose: () => void
  onNavigateMy: () => void
}

export default function EvChargingErrorModal({
  open,
  car,
  onClose,
  onNavigateMy,
}: EvChargingErrorModalProps) {
  const [activeStep, setActiveStep] = useState<EvChargingErrorStepId>('self')
  const stepContent = EV_CHARGING_ERROR_STEPS.find((step) => step.id === activeStep) ?? EV_CHARGING_ERROR_STEPS[0]

  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return
    setActiveStep('self')
  }, [open])

  if (!open) return null

  return (
    <div className="modal-overlay ev-charging-error-overlay" onClick={onClose} role="presentation">
      <div
        className="ev-charging-error-modal card help-guide-modal"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ev-charging-error-title"
      >
        <OverlayHeader title="충전 오류 해결" titleId="ev-charging-error-title" onClose={onClose} />
        <p className="ev-charging-error-intro muted">
          당황하지 마세요. 단계별로 확인하면서 차비서가 함께 도와드릴게요.
        </p>

        <div className="ev-charging-error-step-tabs" role="tablist" aria-label="충전 오류 해결 단계">
          {EV_CHARGING_ERROR_STEPS.map((step) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={activeStep === step.id}
              className={`ev-charging-error-step-tab ${activeStep === step.id ? 'active' : ''}`}
              onClick={() => setActiveStep(step.id)}
            >
              {step.shortLabel}
            </button>
          ))}
        </div>

        <div className="ev-charging-error-step-panel help-guide-content-panel" role="tabpanel">
          <h4 className="ev-charging-error-step-title">{stepContent.label}</h4>
          <p className="ev-charging-error-step-summary">{stepContent.summary}</p>
          <ol className="ev-charging-error-step-list">
            {stepContent.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <InsurancePhoneConnectSection
          car={car}
          onNavigateMy={onNavigateMy}
          primaryLabel="보험사 전화 연결"
          className="ev-charging-error-insurance"
        />
      </div>
    </div>
  )
}
