import { AlertTriangle, Check, Loader2 } from 'lucide-react'
import {
  getMileageSyncIndicatorLabel,
  type MileageSyncStatus,
} from '../utils/mileageSync'

interface MileageSyncIndicatorProps {
  status: MileageSyncStatus
}

export default function MileageSyncIndicator({ status }: MileageSyncIndicatorProps) {
  const label = getMileageSyncIndicatorLabel(status)

  return (
    <span
      className={`mileage-sync-indicator mileage-sync-indicator--${status}`}
      role="status"
      aria-live="polite"
    >
      {status === 'connecting' ? (
        <Loader2 className="mileage-sync-indicator-spinner" aria-hidden="true" size={12} />
      ) : status === 'failed' || status === 'disconnected' ? (
        <AlertTriangle className="mileage-sync-indicator-icon" aria-hidden="true" size={12} />
      ) : (
        <Check className="mileage-sync-indicator-icon" aria-hidden="true" size={12} />
      )}
      <span>{label}</span>
    </span>
  )
}
