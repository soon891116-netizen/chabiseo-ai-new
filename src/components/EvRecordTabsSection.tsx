import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { BatteryHistoryEntry, ChargingRecord, MyGarageCar } from '../types'
import OverlayActionFooter from './OverlayActionFooter'
import OverlayHeader from './OverlayHeader'
import VehicleRecordEmpty from './VehicleRecordEmpty'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { formatCurrency, formatMileageCompact } from '../utils/formatNumber'
import {
  createBatteryHistoryId,
  createChargingRecordId,
  getSohStatusLabel,
  getSohTone,
  resolveCurrentSohPercent,
} from '../utils/evRecords'

type EvRecordTab = 'charging' | 'battery'

interface EvRecordTabsSectionProps {
  car: MyGarageCar
  chargingRecords: ChargingRecord[]
  batteryHistory: BatteryHistoryEntry[]
  onSaveChargingRecord: (record: ChargingRecord) => void
  onDeleteChargingRecord: (recordId: string) => void
  onSaveBatteryHistory: (entry: BatteryHistoryEntry) => void
  onDeleteBatteryHistory: (entryId: string) => void
}

function todayIsoDate(): string {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

export default function EvRecordTabsSection({
  car,
  chargingRecords,
  batteryHistory,
  onSaveChargingRecord,
  onDeleteChargingRecord,
  onSaveBatteryHistory,
  onDeleteBatteryHistory,
}: EvRecordTabsSectionProps) {
  const [activeTab, setActiveTab] = useState<EvRecordTab>('charging')
  const [showChargingModal, setShowChargingModal] = useState(false)
  const [showBatteryModal, setShowBatteryModal] = useState(false)
  const [editingChargingRecord, setEditingChargingRecord] = useState<ChargingRecord | null>(null)
  const [editingBatteryEntry, setEditingBatteryEntry] = useState<BatteryHistoryEntry | null>(null)

  const currentSoh = useMemo(
    () => resolveCurrentSohPercent(car, batteryHistory),
    [car, batteryHistory],
  )
  const currentSohTone = getSohTone(currentSoh)
  const currentSohLabel = getSohStatusLabel(currentSoh)

  useEffect(() => {
    setActiveTab('charging')
    setShowChargingModal(false)
    setShowBatteryModal(false)
    setEditingChargingRecord(null)
    setEditingBatteryEntry(null)
  }, [car.id])

  const openNewChargingModal = () => {
    setEditingChargingRecord(null)
    setShowChargingModal(true)
  }

  const openEditChargingModal = (record: ChargingRecord) => {
    setEditingChargingRecord(record)
    setShowChargingModal(true)
  }

  const openNewBatteryModal = () => {
    setEditingBatteryEntry(null)
    setShowBatteryModal(true)
  }

  const openEditBatteryModal = (entry: BatteryHistoryEntry) => {
    setEditingBatteryEntry(entry)
    setShowBatteryModal(true)
  }

  const closeChargingModal = () => {
    setShowChargingModal(false)
    setEditingChargingRecord(null)
  }

  const closeBatteryModal = () => {
    setShowBatteryModal(false)
    setEditingBatteryEntry(null)
  }

  return (
    <section className="card ev-records-card">
      <div className="maintenance-section-header">
        <h3>⚡ 전기차 관리 기록</h3>
        <p className="card-desc muted">{car.nickname}의 충전·배터리 이력을 관리해요.</p>
      </div>

      <div className="ev-record-summary-card">
        <div className="ev-record-summary-item">
          <span className="ev-record-summary-label">현재 상태</span>
          <strong className={`ev-record-summary-value ev-record-soh-text--${currentSohTone}`}>
            {currentSohLabel} ({currentSoh}%)
          </strong>
        </div>
        <div className="ev-record-summary-divider" aria-hidden="true" />
        <div className="ev-record-summary-item">
          <span className="ev-record-summary-label">총 충전 횟수</span>
          <strong className="ev-record-summary-value font-numeric">{chargingRecords.length}회</strong>
        </div>
      </div>

      <div className="ev-record-tabs" role="tablist" aria-label="전기차 관리 기록 탭">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'charging'}
          className={`ev-record-tab ${activeTab === 'charging' ? 'active' : ''}`}
          onClick={() => setActiveTab('charging')}
        >
          충전 기록
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'battery'}
          className={`ev-record-tab ${activeTab === 'battery' ? 'active' : ''}`}
          onClick={() => setActiveTab('battery')}
        >
          배터리 관리 이력
        </button>
      </div>

      {activeTab === 'charging' ? (
        chargingRecords.length === 0 ? (
          <VehicleRecordEmpty
            message="아직 등록된 충전 기록이 없어요."
            hint="첫 충전 기록을 남겨 보세요!"
            buttonLabel="+ 충전 기록 추가"
            onAction={openNewChargingModal}
          />
        ) : (
          <>
            <ul className="ev-record-list">
              {chargingRecords.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    className="ev-record-item"
                    onClick={() => openEditChargingModal(record)}
                    aria-label={`${record.date} 충전 기록 수정`}
                  >
                    <div>
                      <strong>{record.date}</strong>
                      <span className="muted small">
                        {record.location || '충전'}
                        {record.energyKwh ? ` · ${record.energyKwh}kWh` : ''}
                      </span>
                    </div>
                    <div className="ev-record-item-meta">
                      <strong>{formatCurrency(record.amount)}</strong>
                      <span className="muted small">{formatMileageCompact(record.mileageKm)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="maintenance-add-record-btn-bottom ev-record-add-btn"
              onClick={openNewChargingModal}
            >
              <span className="maintenance-add-record-icon" aria-hidden="true">
                +
              </span>
              <span className="maintenance-add-record-label">충전 기록 추가</span>
            </button>
          </>
        )
      ) : batteryHistory.length === 0 ? (
        <VehicleRecordEmpty
          message="아직 배터리 관리 이력이 없어요."
          hint="SoH 점검 기록을 남겨 보세요!"
          buttonLabel="+ 배터리 이력 추가"
          onAction={openNewBatteryModal}
        />
      ) : (
        <>
          <ul className="ev-record-list">
            {batteryHistory.map((entry) => {
              const sohTone = getSohTone(entry.sohPercent)
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="ev-record-item"
                    onClick={() => openEditBatteryModal(entry)}
                    aria-label={`${entry.date} 배터리 이력 수정`}
                  >
                    <div>
                      <strong>{entry.date}</strong>
                      <span className={`ev-record-soh-badge ev-record-soh-badge--${sohTone}`}>
                        SoH {entry.sohPercent}%
                      </span>
                      <span className="muted small">{formatMileageCompact(entry.mileageKm)}</span>
                      {entry.memo && <span className="muted small ev-record-memo">{entry.memo}</span>}
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
          <button
            type="button"
            className="maintenance-add-record-btn-bottom ev-record-add-btn"
            onClick={openNewBatteryModal}
          >
            <span className="maintenance-add-record-icon" aria-hidden="true">
              +
            </span>
            <span className="maintenance-add-record-label">배터리 이력 추가</span>
          </button>
        </>
      )}

      <ChargingRecordModal
        open={showChargingModal}
        record={editingChargingRecord}
        defaultMileage={car.currentMileage}
        onClose={closeChargingModal}
        onSave={(record) => {
          onSaveChargingRecord({ ...record, vehicleId: car.id })
          closeChargingModal()
        }}
        onDelete={(recordId) => {
          onDeleteChargingRecord(recordId)
          closeChargingModal()
        }}
      />

      <BatteryHistoryModal
        open={showBatteryModal}
        entry={editingBatteryEntry}
        defaultMileage={car.currentMileage}
        onClose={closeBatteryModal}
        onSave={(entry) => {
          onSaveBatteryHistory({ ...entry, vehicleId: car.id })
          closeBatteryModal()
        }}
        onDelete={(entryId) => {
          onDeleteBatteryHistory(entryId)
          closeBatteryModal()
        }}
      />
    </section>
  )
}

interface ChargingRecordModalProps {
  open: boolean
  record: ChargingRecord | null
  defaultMileage: number
  onClose: () => void
  onSave: (record: Omit<ChargingRecord, 'vehicleId'>) => void
  onDelete: (recordId: string) => void
}

function ChargingRecordModal({
  open,
  record,
  defaultMileage,
  onClose,
  onSave,
  onDelete,
}: ChargingRecordModalProps) {
  const isEditing = record != null
  const [date, setDate] = useState(todayIsoDate())
  const [amount, setAmount] = useState('')
  const [energyKwh, setEnergyKwh] = useState('')
  const [mileageKm, setMileageKm] = useState(String(defaultMileage))
  const [location, setLocation] = useState('')
  const [error, setError] = useState<string | null>(null)

  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return
    setDate(record?.date ?? todayIsoDate())
    setAmount(record ? String(record.amount) : '')
    setEnergyKwh(record?.energyKwh != null ? String(record.energyKwh) : '')
    setMileageKm(String(record?.mileageKm ?? defaultMileage))
    setLocation(record?.location ?? '')
    setError(null)
  }, [open, record, defaultMileage])

  if (!open) return null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsedAmount = Number(amount.replace(/,/g, ''))
    const parsedMileage = Number(mileageKm.replace(/,/g, ''))
    const parsedEnergy = energyKwh ? Number(energyKwh) : undefined

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      setError('충전 금액을 올바르게 입력해 주세요.')
      return
    }
    if (!Number.isFinite(parsedMileage) || parsedMileage < 0) {
      setError('주행거리를 올바르게 입력해 주세요.')
      return
    }

    onSave({
      id: record?.id ?? createChargingRecordId(),
      date,
      amount: parsedAmount,
      energyKwh: Number.isFinite(parsedEnergy) ? parsedEnergy : undefined,
      mileageKm: parsedMileage,
      location: location.trim() || undefined,
    })
  }

  return (
    <div className="modal-overlay mileage-manual-edit-overlay" onClick={onClose} role="presentation">
      <div
        className="mileage-manual-edit-modal card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="charging-record-title"
      >
        <OverlayHeader
          title={isEditing ? '충전 기록 수정' : '충전 기록 추가'}
          titleId="charging-record-title"
          onClose={onClose}
        />
        <p className="mileage-manual-edit-desc muted">충전 내역을 남기면 비용과 주행 패턴을 함께 관리할 수 있어요.</p>
        <form className="mileage-manual-edit-form" onSubmit={handleSubmit}>
          <label className="mileage-manual-edit-field">
            <span>충전일</span>
            <input
              className="mileage-manual-edit-input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <label className="mileage-manual-edit-field">
            <span>충전 금액 (원)</span>
            <input
              className="mileage-manual-edit-input font-numeric"
              type="number"
              min={0}
              inputMode="numeric"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="예: 35000"
            />
          </label>
          <label className="mileage-manual-edit-field">
            <span>충전량 (kWh, 선택)</span>
            <input
              className="mileage-manual-edit-input font-numeric"
              type="number"
              min={0}
              step="0.1"
              inputMode="decimal"
              value={energyKwh}
              onChange={(event) => setEnergyKwh(event.target.value)}
              placeholder="예: 42.5"
            />
          </label>
          <label className="mileage-manual-edit-field">
            <span>주행거리 (km)</span>
            <input
              className="mileage-manual-edit-input font-numeric"
              type="number"
              min={0}
              inputMode="numeric"
              value={mileageKm}
              onChange={(event) => setMileageKm(event.target.value)}
            />
          </label>
          <label className="mileage-manual-edit-field">
            <span>충전소 (선택)</span>
            <input
              className="mileage-manual-edit-input"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="예: OO휴게소 급속충전소"
            />
          </label>
          {error && <p className="mileage-manual-edit-error">{error}</p>}
          <OverlayActionFooter
            onCancel={onClose}
            primaryLabel={isEditing ? '변경 저장' : '저장하기'}
            primaryType="submit"
          />
          {isEditing && record && (
            <button
              type="button"
              className="ev-record-delete-btn"
              onClick={() => onDelete(record.id)}
            >
              이 기록 삭제하기
            </button>
          )}
        </form>
      </div>
    </div>
  )
}

interface BatteryHistoryModalProps {
  open: boolean
  entry: BatteryHistoryEntry | null
  defaultMileage: number
  onClose: () => void
  onSave: (entry: Omit<BatteryHistoryEntry, 'vehicleId'>) => void
  onDelete: (entryId: string) => void
}

function BatteryHistoryModal({
  open,
  entry,
  defaultMileage,
  onClose,
  onSave,
  onDelete,
}: BatteryHistoryModalProps) {
  const isEditing = entry != null
  const [date, setDate] = useState(todayIsoDate())
  const [sohPercent, setSohPercent] = useState('96')
  const [mileageKm, setMileageKm] = useState(String(defaultMileage))
  const [memo, setMemo] = useState('')
  const [error, setError] = useState<string | null>(null)

  const parsedPreviewSoh = Number(sohPercent)
  const previewTone = Number.isFinite(parsedPreviewSoh) ? getSohTone(parsedPreviewSoh) : 'good'

  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return
    setDate(entry?.date ?? todayIsoDate())
    setSohPercent(String(entry?.sohPercent ?? 96))
    setMileageKm(String(entry?.mileageKm ?? defaultMileage))
    setMemo(entry?.memo ?? '')
    setError(null)
  }, [open, entry, defaultMileage])

  if (!open) return null

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const parsedSoh = Number(sohPercent)
    const parsedMileage = Number(mileageKm.replace(/,/g, ''))

    if (!Number.isFinite(parsedSoh) || parsedSoh < 0 || parsedSoh > 100) {
      setError('SoH는 0~100 사이로 입력해 주세요.')
      return
    }
    if (!Number.isFinite(parsedMileage) || parsedMileage < 0) {
      setError('주행거리를 올바르게 입력해 주세요.')
      return
    }

    onSave({
      id: entry?.id ?? createBatteryHistoryId(),
      date,
      sohPercent: parsedSoh,
      mileageKm: parsedMileage,
      memo: memo.trim() || undefined,
    })
  }

  return (
    <div className="modal-overlay mileage-manual-edit-overlay" onClick={onClose} role="presentation">
      <div
        className="mileage-manual-edit-modal card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="battery-history-title"
      >
        <OverlayHeader
          title={isEditing ? '배터리 이력 수정' : '배터리 관리 이력 추가'}
          titleId="battery-history-title"
          onClose={onClose}
        />
        <p className="mileage-manual-edit-desc muted">정기 점검 SoH를 기록해 두면 배터리 상태 변화를 쉽게 확인할 수 있어요.</p>
        <form className="mileage-manual-edit-form" onSubmit={handleSubmit}>
          <label className="mileage-manual-edit-field">
            <span>점검일</span>
            <input
              className="mileage-manual-edit-input"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
          <label className="mileage-manual-edit-field">
            <span>배터리 건강 SoH (%)</span>
            <div className="mileage-manual-edit-control">
              <input
                className="mileage-manual-edit-input font-numeric"
                type="number"
                min={0}
                max={100}
                inputMode="numeric"
                value={sohPercent}
                onChange={(event) => setSohPercent(event.target.value)}
              />
              {Number.isFinite(parsedPreviewSoh) && (
                <span className={`ev-record-soh-preview ev-record-soh-badge--${previewTone}`}>
                  {getSohStatusLabel(parsedPreviewSoh)} · {parsedPreviewSoh}%
                </span>
              )}
            </div>
          </label>
          <label className="mileage-manual-edit-field">
            <span>주행거리 (km)</span>
            <input
              className="mileage-manual-edit-input font-numeric"
              type="number"
              min={0}
              inputMode="numeric"
              value={mileageKm}
              onChange={(event) => setMileageKm(event.target.value)}
            />
          </label>
          <label className="mileage-manual-edit-field">
            <span>메모 (선택)</span>
            <input
              className="mileage-manual-edit-input"
              type="text"
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              placeholder="예: 공식 서비스센터 점검"
            />
          </label>
          {error && <p className="mileage-manual-edit-error">{error}</p>}
          <OverlayActionFooter
            onCancel={onClose}
            primaryLabel={isEditing ? '변경 저장' : '저장하기'}
            primaryType="submit"
          />
          {isEditing && entry && (
            <button
              type="button"
              className="ev-record-delete-btn"
              onClick={() => onDelete(entry.id)}
            >
              이 기록 삭제하기
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
