import type { MyGarageCar } from '../types'
import { getSohStatusLabel, getSohTone } from '../utils/evRecords'
import { resolveEvBatteryMetrics } from '../utils/evVehicle'

interface EvDashboardCardProps {
  car: MyGarageCar
  compact?: boolean
}

function getBatteryTone(level: number): 'good' | 'warn' | 'low' {
  if (level >= 60) return 'good'
  if (level >= 25) return 'warn'
  return 'low'
}

export default function EvDashboardCard({ car, compact = false }: EvDashboardCardProps) {
  const { batteryLevel, batterySoh, estimatedRangeKm } = resolveEvBatteryMetrics(car)
  const levelTone = getBatteryTone(batteryLevel)
  const sohTone = getSohTone(batterySoh)

  return (
    <section className={`card ev-dashboard-card ${compact ? 'ev-dashboard-card--compact' : ''}`}>
      <div className="ev-dashboard-head">
        <div>
          <p className="ev-dashboard-badge">⚡ 전기차 전용 모드</p>
          <h3 className="ev-dashboard-title">{compact ? '배터리 상태' : '전기차 배터리 대시보드'}</h3>
          {!compact && (
            <p className="muted small ev-dashboard-desc">
              {car.nickname}의 배터리 상태를 한눈에 확인해 보세요.
            </p>
          )}
        </div>
      </div>

      <div className="ev-dashboard-grid">
        <article className={`ev-dashboard-stat ev-dashboard-stat--${levelTone}`}>
          <span className="ev-dashboard-stat-label">배터리 잔량</span>
          <strong className="ev-dashboard-stat-value font-numeric">{batteryLevel}%</strong>
          <div
            className="ev-dashboard-progress"
            role="progressbar"
            aria-valuenow={batteryLevel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`배터리 잔량 ${batteryLevel}%`}
          >
            <span className="ev-dashboard-progress-fill" style={{ width: `${batteryLevel}%` }} />
          </div>
        </article>

        <article className={`ev-dashboard-stat ev-dashboard-stat--${sohTone}`}>
          <span className="ev-dashboard-stat-label">배터리 건강 (SoH)</span>
          <strong className="ev-dashboard-stat-value font-numeric">{batterySoh}%</strong>
          <p className="muted small ev-dashboard-stat-hint">
            {getSohStatusLabel(batterySoh)}
          </p>
        </article>

        <article className="ev-dashboard-stat ev-dashboard-stat--range">
          <span className="ev-dashboard-stat-label">주행 가능 거리</span>
          <strong className="ev-dashboard-stat-value font-numeric">{estimatedRangeKm} km</strong>
          <p className="muted small ev-dashboard-stat-hint">현재 잔량 기준 예상 거리예요</p>
        </article>
      </div>
    </section>
  )
}
