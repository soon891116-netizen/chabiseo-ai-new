import { useEffect, useMemo, useState } from 'react'
import type { BatteryHistoryEntry, ChargingRecord, ExpenseRecord, MaintenanceNote, MaintenanceSchedule, MaintenanceType, MyGarageCar } from '../types'
import ExpenseRecordModal from '../components/ExpenseRecordModal'
import EvDashboardCard from '../components/EvDashboardCard'
import EvRecordTabsSection from '../components/EvRecordTabsSection'
import MileageManualEditModal from '../components/MileageManualEditModal'
import MileageSyncIndicator from '../components/MileageSyncIndicator'
import VehicleRecordEmpty from '../components/VehicleRecordEmpty'
import { useMileageSyncStatus } from '../hooks/useMileageSyncStatus'
import { mergeVehicleExpenses } from '../hooks/useActiveVehicleData'
import {
  formatNoteSummary,
  garageCarToMaintenanceCar,
  getDefaultExpenseTitleForMaintenanceType,
  getMaintenanceItemStatuses,
  getMaintenanceWarnings,
  groupMaintenanceNotesByDate,
  getVisibleMaintenanceNoteGroups,
  needsMaintenanceAction,
  sortMaintenanceNotesByRecency,
} from '../utils/maintenance'
import { getDefaultExpenseDate } from '../utils/expenses'
import { formatMileageCompact, formatMileageInput } from '../utils/formatNumber'
import { getMileageSyncHint, needsMileageManualFallback } from '../utils/mileageSync'
import { filterMaintenanceItemsForFuelType, isElectricVehicle } from '../utils/evVehicle'
import { needsPurchaseMileageHint, PURCHASE_MILEAGE_HINT_MESSAGE } from '../utils/carProfile'

const MAINTENANCE_NOTE_PREVIEW_COUNT = 5

interface MaintenanceAlertsPageProps {
  selectedGarageCar: MyGarageCar | null
  vehicleSchedules: MaintenanceSchedule[]
  vehicleNotes: MaintenanceNote[]
  vehicleExpenses: ExpenseRecord[]
  vehicleChargingRecords: ChargingRecord[]
  vehicleBatteryHistory: BatteryHistoryEntry[]
  allExpenses: ExpenseRecord[]
  onUpdateMileage: (mileage: number) => void
  onSaveExpenses: (expenses: ExpenseRecord[], savedRecord?: ExpenseRecord) => void
  onSaveChargingRecord: (record: ChargingRecord) => void
  onDeleteChargingRecord: (recordId: string) => void
  onSaveBatteryHistory: (entry: BatteryHistoryEntry) => void
  onDeleteBatteryHistory: (entryId: string) => void
}

export default function MaintenanceAlertsPage({
  selectedGarageCar,
  vehicleSchedules,
  vehicleNotes,
  vehicleExpenses,
  vehicleChargingRecords,
  vehicleBatteryHistory,
  allExpenses,
  onUpdateMileage,
  onSaveExpenses,
  onSaveChargingRecord,
  onDeleteChargingRecord,
  onSaveBatteryHistory,
  onDeleteBatteryHistory,
}: MaintenanceAlertsPageProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  const [showManualMileageModal, setShowManualMileageModal] = useState(false)
  const [modalDefaultTitle, setModalDefaultTitle] = useState<string | undefined>()
  const today = useMemo(() => new Date(), [])
  const { status: mileageSyncStatus, markManualUpdated } = useMileageSyncStatus(selectedGarageCar?.id)

  useEffect(() => {
    setIsExpanded(false)
    setShowExpenseModal(false)
    setShowManualMileageModal(false)
    setModalDefaultTitle(undefined)
  }, [selectedGarageCar?.id])

  const effectiveMileage = selectedGarageCar?.currentMileage ?? 0
  const showManualMileageFallback = needsMileageManualFallback(mileageSyncStatus)
  const mileageSyncHint = getMileageSyncHint(mileageSyncStatus)

  const maintenanceCar = useMemo(() => {
    if (!selectedGarageCar) return null
    return {
      ...garageCarToMaintenanceCar(selectedGarageCar),
      mileage: effectiveMileage,
    }
  }, [selectedGarageCar, effectiveMileage])

  const items = useMemo(() => {
    if (!maintenanceCar) return []
    const allItems = getMaintenanceItemStatuses(maintenanceCar, vehicleSchedules)
    return filterMaintenanceItemsForFuelType(allItems, selectedGarageCar?.fuelType)
  }, [maintenanceCar, vehicleSchedules, selectedGarageCar?.fuelType])

  const warnings = useMemo(() => getMaintenanceWarnings(items), [items])

  const sortedNotes = useMemo(
    () => sortMaintenanceNotesByRecency(vehicleNotes),
    [vehicleNotes],
  )

  const groupedNotes = useMemo(
    () => groupMaintenanceNotesByDate(sortedNotes),
    [sortedNotes],
  )

  const { visibleGroups, hasMore: hasMoreNotes } = useMemo(
    () => getVisibleMaintenanceNoteGroups(groupedNotes, isExpanded, MAINTENANCE_NOTE_PREVIEW_COUNT),
    [groupedNotes, isExpanded],
  )

  const defaultExpenseDate = useMemo(
    () => getDefaultExpenseDate(today.getFullYear(), today.getMonth(), today.getDate()),
    [today],
  )

  const openExpenseModal = (maintenanceType?: MaintenanceType) => {
    setModalDefaultTitle(
      maintenanceType ? getDefaultExpenseTitleForMaintenanceType(maintenanceType) : undefined,
    )
    setShowExpenseModal(true)
  }

  const closeExpenseModal = () => {
    setShowExpenseModal(false)
    setModalDefaultTitle(undefined)
  }

  const handleSaveExpense = (record: ExpenseRecord) => {
    if (!selectedGarageCar) return

    const recordWithVehicle = { ...record, vehicleId: selectedGarageCar.id }
    onSaveExpenses(
      mergeVehicleExpenses(allExpenses, selectedGarageCar.id, [recordWithVehicle, ...vehicleExpenses]),
      recordWithVehicle,
    )
  }

  if (!selectedGarageCar || !maintenanceCar) {
    return (
      <div className="page maintenance-page">
        <section className="card empty-state">
          <p>🚗</p>
          <h3>차량을 먼저 선택해 주세요</h3>
          <p className="muted">MY 탭에서 차량을 등록·선택하면 정비 일정을 확인할 수 있어요.</p>
        </section>
      </div>
    )
  }

  const allGood = warnings.length === 0

  const handleManualMileageSave = (mileage: number) => {
    onUpdateMileage(mileage)
    markManualUpdated()
  }

  const handleSaveChargingRecord = (record: ChargingRecord) => {
    if (!selectedGarageCar) return
    onSaveChargingRecord(record)
  }

  const handleSaveBatteryHistory = (entry: BatteryHistoryEntry) => {
    if (!selectedGarageCar) return
    onSaveBatteryHistory(entry)
  }

  const isEvMode = isElectricVehicle(selectedGarageCar)
  const showPurchaseMileageHint = needsPurchaseMileageHint(selectedGarageCar)

  const handleRegisterMaintenance = (type: MaintenanceType) => {
    openExpenseModal(type)
  }

  return (
    <div className="page maintenance-page">
      <section className="card maintenance-overview-card">
        <div className="maintenance-overview-intro">
          <h2>{isEvMode ? '⚡ 전기차 관리' : '🔧 정비 · 소모품'}</h2>
          <p className="muted">
            <strong>{selectedGarageCar.nickname}</strong>
            {isEvMode
              ? '의 배터리와 전기차 점검 일정을 쉽게 확인할 수 있어요.'
              : '의 교체 시기를 쉬운 말로 알려드릴게요.'}
          </p>
        </div>

        {allGood ? (
          <div className="maintenance-overview-status maintenance-overview-status--good">
            <p className="maintenance-overview-status-icon" aria-hidden="true">
              ✨
            </p>
            <div className="maintenance-overview-status-copy">
              <h3>모든 정비 일정이 양호해요!</h3>
              <p className="muted">한 달 안에 교체할 항목이 없어요. 다음 시기가 가까워지면 알려드릴게요.</p>
            </div>
          </div>
        ) : (
          <div className="maintenance-overview-status maintenance-overview-status--warn">
            <p className="maintenance-overview-status-icon" aria-hidden="true">
              ⚠️
            </p>
            <div className="maintenance-overview-status-copy">
              <h3>곧 교체가 필요해요</h3>
              <p className="muted">아래 소모품을 미리 확인해 주세요.</p>
              <ul className="maintenance-warning-list">
                {warnings.map((item) => (
                  <li key={item.type}>
                    <strong>{item.label}</strong>
                    <span>{item.remainingText}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="maintenance-overview-mileage">
          <div className="maintenance-mileage-head">
            <span className="maintenance-mileage-title">현재 주행거리 (km)</span>
            <MileageSyncIndicator status={mileageSyncStatus} />
          </div>
          <div className="maintenance-mileage-row">
            <strong className="maintenance-mileage-value font-numeric">
              {formatMileageInput(selectedGarageCar.currentMileage)} km
            </strong>
            {showManualMileageFallback && (
              <button
                type="button"
                className="maintenance-mileage-manual-btn"
                onClick={() => setShowManualMileageModal(true)}
              >
                수동 수정
              </button>
            )}
          </div>
          <p className={`muted small mileage-sync-hint mileage-sync-hint--${mileageSyncStatus}`}>
            {mileageSyncHint}
          </p>
          {showPurchaseMileageHint && (
            <p className="maintenance-purchase-mileage-hint" role="status">
              {PURCHASE_MILEAGE_HINT_MESSAGE}
            </p>
          )}
        </div>
      </section>

      {isEvMode && <EvDashboardCard car={selectedGarageCar} compact />}

      <section className="card">
        <h3>{isEvMode ? '📋 전기차 점검 주기' : '📋 소모품 교체 주기'}</h3>
        <p className="card-desc muted">
          {isEvMode
            ? '엔진오일 대신 전기차에 필요한 점검 항목만 모아두었어요.'
            : '남은 주행거리와 기간을 함께 확인할 수 있어요.'}
        </p>
        <div className="maintenance-item-list">
          {items.map((item) => {
            const needsAction = needsMaintenanceAction(item)

            return (
              <div
                key={item.type}
                className={`maintenance-item-row ${needsAction ? 'attention' : ''}`}
              >
                <div className="maintenance-item-info">
                  <strong>{item.label}</strong>
                  <span className="maintenance-remaining">{item.remainingText}</span>
                  <span className="muted small">
                    {formatMileageCompact(item.schedule.intervalKm)} · {item.schedule.intervalMonths}개월
                    주기
                    {item.schedule.lastServiceDate
                      ? ` · 마지막 교체 ${item.schedule.lastServiceDate}`
                      : ''}
                  </span>
                </div>
                {needsAction ? (
                  <button
                    className="maintenance-action-btn"
                    onClick={() => handleRegisterMaintenance(item.type)}
                    type="button"
                  >
                    교체하기
                  </button>
                ) : (
                  <span className="maintenance-status-badge" aria-label={`${item.label} 교체 완료`}>
                    교체 완료
                  </span>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {isEvMode ? (
        <EvRecordTabsSection
          car={selectedGarageCar}
          chargingRecords={vehicleChargingRecords}
          batteryHistory={vehicleBatteryHistory}
          onSaveChargingRecord={handleSaveChargingRecord}
          onDeleteChargingRecord={onDeleteChargingRecord}
          onSaveBatteryHistory={handleSaveBatteryHistory}
          onDeleteBatteryHistory={onDeleteBatteryHistory}
        />
      ) : (
        <section className="card maintenance-records-card">
          <div className="maintenance-section-header">
            <h3>🛠️ 정비 받은 기록</h3>
            <p className="card-desc muted">{selectedGarageCar.nickname}에서 받은 정비 이력이에요.</p>
          </div>
          {sortedNotes.length === 0 ? (
            <VehicleRecordEmpty
              message="아직 등록된 정비 기록이 없어요."
              hint="첫 기록을 추가해 보세요!"
              buttonLabel="+ 첫 정비 기록 남기기"
              onAction={() => openExpenseModal()}
            />
          ) : (
            <>
              <div className="maintenance-note-groups">
                {visibleGroups.map((group) => (
                  <section key={group.dateKey} className="maintenance-note-date-group">
                    <h4 className="maintenance-note-date-heading">{group.dateLabel}</h4>
                    <ul className="maintenance-note-group-list">
                      {group.notes.map((note) => (
                        <li key={note.id} className="maintenance-note-item">
                          <strong className="maintenance-note-summary">{formatNoteSummary(note)}</strong>
                          {note.shopName && <span className="muted small">{note.shopName}</span>}
                          {note.memo && <span className="muted small maintenance-note-memo">{note.memo}</span>}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              {hasMoreNotes && (
                <button
                  type="button"
                  className="maintenance-note-expand-btn"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  aria-expanded={isExpanded}
                >
                  {isExpanded ? '접기' : '+ 이전 정비 기록 더 보기'}
                </button>
              )}
              <button
                type="button"
                className="maintenance-add-record-btn-bottom"
                onClick={() => openExpenseModal()}
              >
                <span className="maintenance-add-record-icon" aria-hidden="true">
                  +
                </span>
                <span className="maintenance-add-record-label">새 정비 기록 등록</span>
              </button>
            </>
          )}
        </section>
      )}

      <MileageManualEditModal
        open={showManualMileageModal}
        initialMileage={selectedGarageCar.currentMileage}
        onClose={() => setShowManualMileageModal(false)}
        onSave={handleManualMileageSave}
      />

      <ExpenseRecordModal
        open={showExpenseModal}
        selectedGarageCar={selectedGarageCar}
        viewYear={today.getFullYear()}
        viewMonth={today.getMonth()}
        defaultDate={defaultExpenseDate}
        defaultCategory="maintenance"
        defaultTitle={modalDefaultTitle}
        variant="maintenance-record"
        editingExpense={null}
        onClose={closeExpenseModal}
        onSave={handleSaveExpense}
      />
    </div>
  )
}
