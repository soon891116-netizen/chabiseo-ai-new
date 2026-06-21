import { useState } from 'react'
import DashboardWarningAnalyzer from '../components/DashboardWarningAnalyzer'
import { WARNING_LIGHTS, DANGER_LABELS } from '../data/warningLights'
import type { Car, DangerLevel } from '../types'

interface WarningLightsPageProps {
  car: Car | null
  onNavigateMy: () => void
}

export default function WarningLightsPage({ car, onNavigateMy }: WarningLightsPageProps) {
  const [filter, setFilter] = useState<DangerLevel | 'all'>('all')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [showList, setShowList] = useState(true)

  const filtered =
    filter === 'all' ? WARNING_LIGHTS : WARNING_LIGHTS.filter((w) => w.danger === filter)

  return (
    <div className="page">
      <section className="card">
        <h2>💡 경고등</h2>
        <p className="muted">
          계기판 사진을 올리면 AI가 차종·연식별로 분석하고, 정비소·비용도 추천해 드려요.
        </p>
        <button
          className="btn ghost sm"
          onClick={() => setShowList(!showList)}
          type="button"
        >
          {showList ? '목록 접기' : '경고등 목록 보기'}
        </button>
      </section>

      <DashboardWarningAnalyzer car={car} onNavigateMy={onNavigateMy} />

      {showList && (
        <>
          <section className="card">
            <h3>📋 경고등 설명 목록</h3>
            <div className="filter-row">
              {(['all', 'low', 'medium', 'high', 'critical'] as const).map((level) => (
                <button
                  key={level}
                  className={`filter-chip ${filter === level ? 'active' : ''}`}
                  onClick={() => setFilter(level)}
                  type="button"
                >
                  {level === 'all' ? '전체' : DANGER_LABELS[level].label}
                </button>
              ))}
            </div>
          </section>

          {filtered.map((light) => {
            const danger = DANGER_LABELS[light.danger]
            const isOpen = expanded === light.id

            return (
              <section
                key={light.id}
                className="card warning-card"
                style={{ borderLeftColor: danger.color }}
              >
                <button
                  className="warning-toggle"
                  onClick={() => setExpanded(isOpen ? null : light.id)}
                  type="button"
                >
                  <span className="warning-icon">{light.icon}</span>
                  <div className="warning-info">
                    <strong>{light.name}</strong>
                    <span className="danger-badge" style={{ background: danger.color }}>
                      {danger.label}
                    </span>
                  </div>
                  <span className="chevron">{isOpen ? '▲' : '▼'}</span>
                </button>

                {isOpen && (
                  <div className="warning-detail">
                    <div className="detail-block">
                      <h4>무슨 뜻인가요?</h4>
                      <p>{light.meaning}</p>
                    </div>
                    <div className="detail-block action">
                      <h4>어떻게 해야 하나요?</h4>
                      <p>{light.action}</p>
                    </div>
                  </div>
                )}
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}
