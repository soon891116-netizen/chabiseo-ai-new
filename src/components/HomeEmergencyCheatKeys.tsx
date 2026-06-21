import {
  AlertTriangle,
  Battery,
  Circle,
  Flame,
  ShieldAlert,
  Truck,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { EmergencyHelpType } from '../utils/emergencyHelp'
import type { EvCheatKeyTipId } from '../utils/evVehicle'

export type EmergencyCheatKeyItem =
  | {
      id: string
      label: string
      type: EmergencyHelpType
    }
  | {
      id: string
      label: string
      action: 'fines-inquiry'
    }
  | {
      id: string
      label: string
      action: 'ev-tip'
      tipId: EvCheatKeyTipId
    }

const CHEAT_KEY_ICONS: Record<string, LucideIcon> = {
  accident: AlertTriangle,
  tow: Truck,
  battery: Battery,
  tire: Circle,
  breakdown: Wrench,
  fines: ShieldAlert,
  'charging-error': Zap,
  'ev-fire': Flame,
}

const CHEAT_KEY_ICON_SIZE = 26
const CHEAT_KEY_ICON_STROKE = 1.75

interface HomeEmergencyCheatKeysProps {
  items: EmergencyCheatKeyItem[]
  onSelect: (item: EmergencyCheatKeyItem) => void
}

function CheatKeyIcon({ id }: { id: string }) {
  const Icon = CHEAT_KEY_ICONS[id]
  if (!Icon) return null

  return (
    <span className="emergency-cheat-icon" aria-hidden="true">
      <Icon size={CHEAT_KEY_ICON_SIZE} strokeWidth={CHEAT_KEY_ICON_STROKE} />
    </span>
  )
}

export default function HomeEmergencyCheatKeys({ items, onSelect }: HomeEmergencyCheatKeysProps) {
  const gridClassName =
    items.length % 3 !== 0
      ? 'emergency-cheat-grid emergency-cheat-grid--balanced'
      : 'emergency-cheat-grid'

  return (
    <section className="card emergency-cheat-card">
      <h3 className="card-title">긴급 상황 대처법 치트키</h3>
      <p className="card-desc muted">당황하지 마세요, 차비서가 도와드릴게요</p>
      <div className={gridClassName}>
        {items.map((item) => (
          <button
            key={item.id}
            className="emergency-cheat-btn"
            type="button"
            onClick={() => onSelect(item)}
          >
            <CheatKeyIcon id={item.id} />
            <span className="emergency-cheat-label">{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
