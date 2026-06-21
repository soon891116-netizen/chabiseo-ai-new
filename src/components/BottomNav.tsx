import type { TabId } from '../types'

interface NavItem {
  id: TabId
  label: string
  icon: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: '홈', icon: '🏠' },
  { id: 'alerts', label: '정비', icon: '🔧' },
  { id: 'ai', label: 'AI진단', icon: '🤖' },
  { id: 'notes', label: '차계부', icon: '📝' },
  { id: 'my', label: '마이', icon: '👤' },
]

interface BottomNavProps {
  active: TabId
  onChange: (tab: TabId) => void
}

export default function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="bottom-nav bottom-nav-single">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          className={`nav-item ${active === item.id ? 'active' : ''}`}
          onClick={() => onChange(item.id)}
          type="button"
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  )
}
