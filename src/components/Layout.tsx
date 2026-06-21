import type { ReactNode } from 'react'
import BottomNav from './BottomNav'
import type { TabId } from '../types'

interface LayoutProps {
  activeTab: TabId
  onTabChange: (tab: TabId) => void
  children: ReactNode
}

export default function Layout({ activeTab, onTabChange, children }: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">🌸</span>
          <div>
            <h1>차비서</h1>
            <p>나만의 차량 관리 도우미</p>
          </div>
        </div>
      </header>
      <main className="app-main">{children}</main>
      <BottomNav active={activeTab} onChange={onTabChange} />
    </div>
  )
}
