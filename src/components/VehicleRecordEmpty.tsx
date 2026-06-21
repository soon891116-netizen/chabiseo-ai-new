interface VehicleRecordEmptyProps {
  message?: string
  hint?: string
  buttonLabel: string
  onAction: () => void
}

export default function VehicleRecordEmpty({
  message = '아직 등록된 내역이 없어요.',
  hint = '첫 기록을 추가해 보세요!',
  buttonLabel,
  onAction,
}: VehicleRecordEmptyProps) {
  return (
    <div className="vehicle-record-empty">
      <p className="vehicle-record-empty-message">{message}</p>
      <p className="vehicle-record-empty-hint">{hint}</p>
      <button type="button" className="vehicle-record-empty-btn" onClick={onAction}>
        {buttonLabel}
      </button>
    </div>
  )
}
