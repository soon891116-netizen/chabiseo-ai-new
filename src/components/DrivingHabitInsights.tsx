import type { Car, MaintenanceNote } from '../types'
import type { DrivingHabitProfile } from '../types/driving'
import { getHabitBasedAlerts, URGENCY_LABELS } from '../utils/drivingHabits'

interface DrivingHabitInsightsProps {
  profile: DrivingHabitProfile | null
  car: Car | null
  gpsTotalKm: number
  notes: MaintenanceNote[]
  tripCount: number
}

export default function DrivingHabitInsights({
  profile,
  car,
  gpsTotalKm,
  notes,
  tripCount,
}: DrivingHabitInsightsProps) {
  const alerts = profile ? getHabitBasedAlerts(profile, car, gpsTotalKm, notes) : []
  const inspections = alerts.filter((a) => a.kind === 'inspection')
  const failures = alerts.filter((a) => a.kind === 'failure')

  if (tripCount < 2) {
    return (
      <section className="card habit-card empty-habit">
        <h3>🧭 운전 습관 분석</h3>
        <p className="muted">
          GPS 추적을 켠 채로 2회 이상 운행하면 평소 운전 패턴을 분석해 드려요.
        </p>
        <p className="muted small">운행 시작 → ON, 종료 → OFF 로 기록해 주세요.</p>
      </section>
    )
  }

  return (
    <section className="card habit-card">
      <h3>🧭 내 운전 습관</h3>
      {profile && (
        <>
          <div className="habit-labels">
            {profile.labels.map((label) => (
              <span key={label} className="habit-tag">
                {label}
              </span>
            ))}
          </div>
          <div className="habit-stats-row">
            <div>
              <span className="muted small">일 평균</span>
              <strong>{profile.avgDailyKm} km</strong>
            </div>
            <div>
              <span className="muted small">1회 평균</span>
              <strong>{profile.avgTripKm} km</strong>
            </div>
            <div>
              <span className="muted small">주간 추정</span>
              <strong>{profile.weeklyKm} km</strong>
            </div>
          </div>
        </>
      )}

      {inspections.length > 0 && (
        <div className="habit-section">
          <h4>✅ 받아야 할 점검</h4>
          {inspections.map((alert) => (
            <div key={alert.id} className={`habit-alert inspection ${alert.urgency}`}>
              <div className="habit-alert-head">
                <strong>{alert.title}</strong>
                <span className={`habit-urgency ${alert.urgency}`}>
                  {URGENCY_LABELS[alert.urgency]}
                </span>
              </div>
              <p className="muted small">{alert.reason}</p>
              <p className="habit-rec">{alert.recommendation}</p>
            </div>
          ))}
        </div>
      )}

      {failures.length > 0 && (
        <div className="habit-section">
          <h4>⚠️ 곧 발생할 수 있는 고장</h4>
          {failures.map((alert) => (
            <div key={alert.id} className={`habit-alert failure ${alert.urgency}`}>
              <div className="habit-alert-head">
                <strong>{alert.title}</strong>
                <span className={`habit-urgency ${alert.urgency}`}>
                  {URGENCY_LABELS[alert.urgency]}
                </span>
              </div>
              <p className="muted small">{alert.reason}</p>
              <p className="habit-rec">{alert.recommendation}</p>
            </div>
          ))}
        </div>
      )}

      {alerts.length === 0 && profile && (
        <p className="muted compare-empty">현재 운전 습관 기준으로 긴급 점검·고장 징후는 없어요. ✨</p>
      )}
    </section>
  )
}
