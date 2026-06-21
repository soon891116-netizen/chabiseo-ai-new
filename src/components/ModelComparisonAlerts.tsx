import type { Car } from '../types'
import { formatMileage, formatMileageCompact } from '../utils/formatNumber'
import { getModelComparisonAlerts, STATUS_LABELS } from '../utils/modelAlerts'

interface ModelComparisonAlertsProps {
  car: Car
  gpsTotalKm: number
}

export default function ModelComparisonAlerts({ car, gpsTotalKm }: ModelComparisonAlertsProps) {
  const { benchmarkLabel, effectiveKm, avgAnnualKm, checks, failures } =
    getModelComparisonAlerts(car, gpsTotalKm)

  const hasAlerts = checks.length > 0 || failures.length > 0

  return (
    <section className="card model-compare-card">
      <h3>📊 같은 차종 누적 km 비교</h3>
      <p className="muted small">
        {benchmarkLabel} 기준 · 평균 연간 {formatMileageCompact(avgAnnualKm)}
      </p>

      <div className="compare-km-bar">
        <div className="compare-km-item">
          <span className="muted small">등록 주행거리</span>
          <strong className="font-numeric">{formatMileage(car.mileage)}</strong>
        </div>
        <div className="compare-km-item">
          <span className="muted small">GPS 누적</span>
          <strong>+{gpsTotalKm.toFixed(1)} km</strong>
        </div>
        <div className="compare-km-item highlight">
          <span className="muted small">비교 기준</span>
          <strong className="font-numeric">{formatMileage(effectiveKm)}</strong>
        </div>
      </div>

      {!hasAlerts ? (
        <p className="muted compare-empty">
          현재 주행거리 기준으로 당장 필요한 점검·고장 알림이 없어요. ✨
        </p>
      ) : (
        <>
          {checks.length > 0 && (
            <div className="compare-section">
              <h4>🔧 예상 점검</h4>
              {checks.map((alert) => (
                <div key={alert.id} className={`compare-alert check ${alert.status}`}>
                  <div className="compare-alert-head">
                    <strong>{alert.title}</strong>
                    <span className={`compare-badge ${alert.status}`}>
                      {STATUS_LABELS[alert.status]}
                    </span>
                  </div>
                  <p className="muted small">{alert.description}</p>
                  <span className="compare-km-ref muted small">
                    기준 {formatMileage(alert.km)}
                    {alert.status === 'overdue'
                      ? ` · ${formatMileage(alert.kmDiff)} 초과`
                      : ` · ${formatMileage(Math.abs(alert.kmDiff))} ${alert.status === 'soon' ? '남음' : '전'}`}
                  </span>
                </div>
              ))}
            </div>
          )}

          {failures.length > 0 && (
            <div className="compare-section">
              <h4>⚠️ 고장 주의</h4>
              {failures.map((alert) => (
                <div key={alert.id} className={`compare-alert failure ${alert.status}`}>
                  <div className="compare-alert-head">
                    <strong>{alert.title}</strong>
                    <span className={`compare-badge ${alert.status}`}>
                      {alert.status === 'overdue' ? '위험 구간' : STATUS_LABELS[alert.status]}
                    </span>
                  </div>
                  <p className="muted small">{alert.description}</p>
                  <span className="compare-km-ref muted small">
                    주의 {formatMileage(alert.km)}
                    {alert.status === 'overdue'
                      ? ` · ${formatMileage(alert.kmDiff)} 초과`
                      : ` · ${formatMileage(Math.abs(alert.kmDiff))} ${alert.status === 'soon' ? '남음' : '전'}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
