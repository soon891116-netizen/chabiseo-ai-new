interface DrivingTrackerProps {
  todayKm: number
  totalKm: number
  isTracking: boolean
  gpsError: string | null
  tripCount: number
  onToggle: (enabled: boolean) => void
}

export default function DrivingTracker({
  todayKm,
  totalKm,
  isTracking,
  gpsError,
  tripCount,
  onToggle,
}: DrivingTrackerProps) {
  return (
    <section className="card driving-card">
      <div className="section-header">
        <h3>📍 GPS 운행 추적</h3>
        <div className="toggle-wrap">
          <span className={`tracking-status ${isTracking ? 'on' : 'off'}`}>
            {isTracking ? 'ON' : 'OFF'}
          </span>
          <button
            type="button"
            className={`toggle ${isTracking ? 'active' : ''}`}
            role="switch"
            aria-checked={isTracking}
            aria-label="GPS 추적"
            onClick={() => onToggle(!isTracking)}
          >
            <span className="toggle-knob" />
          </button>
        </div>
      </div>

      <p className="muted small">
        {isTracking
          ? '운행 중이에요. 주행이 끝나면 OFF로 꺼 주세요.'
          : '운행을 시작할 때 ON으로 켜 주세요.'}
      </p>

      <div className="driving-stats">
        <div className="driving-stat">
          <span className="driving-label">오늘 운행</span>
          <strong className="driving-value">{todayKm.toFixed(2)} km</strong>
        </div>
        <div className="driving-stat">
          <span className="driving-label">누적 운행</span>
          <strong className="driving-value">{totalKm.toFixed(1)} km</strong>
        </div>
        <div className="driving-stat">
          <span className="driving-label">기록된 운행</span>
          <strong className="driving-value">{tripCount}회</strong>
        </div>
      </div>

      {gpsError && <p className="error-text">{gpsError}</p>}
    </section>
  )
}
