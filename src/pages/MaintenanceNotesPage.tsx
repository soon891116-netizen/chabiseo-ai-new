import { useEffect, useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import type { ExpenseCategory, ExpenseRecord, MyGarageCar } from '../types'
import ExpenseCalendar from '../components/ExpenseCalendar'
import ExpenseRecordModal from '../components/ExpenseRecordModal'
import ExpenseStatsCard from '../components/ExpenseStatsCard'
import ExpenseYearMonthlySummary from '../components/ExpenseYearMonthlySummary'
import VehicleRecordEmpty from '../components/VehicleRecordEmpty'
import { mergeVehicleExpenses } from '../hooks/useActiveVehicleData'
import {
  EXPENSE_CATEGORY_EMOJI,
  EXPENSE_CATEGORY_LABELS,
  filterExpensesByMonth,
  formatCurrency,
  formatExpenseListDate,
  getAddExpenseButtonLabel,
  getDefaultExpenseDate,
  isCurrentMonth,
  sortExpensesByDate,
  type ExpenseStatsPeriod,
} from '../utils/expenses'
import { formatMileage } from '../utils/formatNumber'

interface MaintenanceNotesPageProps {
  selectedGarageCar: MyGarageCar | null
  vehicleExpenses: ExpenseRecord[]
  allExpenses: ExpenseRecord[]
  onSaveExpenses: (expenses: ExpenseRecord[], savedRecord?: ExpenseRecord) => void
  onDeleteExpense?: (expenseId: string) => void
}

export default function MaintenanceNotesPage({
  selectedGarageCar,
  vehicleExpenses,
  allExpenses,
  onSaveExpenses,
  onDeleteExpense,
}: MaintenanceNotesPageProps) {
  const today = new Date()
  const [showModal, setShowModal] = useState(false)
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null)
  const [modalDefaultCategory, setModalDefaultCategory] = useState<ExpenseCategory | undefined>()
  const [modalDefaultTitle, setModalDefaultTitle] = useState<string | undefined>()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate())
  const [statsPeriod, setStatsPeriod] = useState<ExpenseStatsPeriod>('month')

  useEffect(() => {
    setShowModal(false)
    setEditingExpense(null)
    setModalDefaultCategory(undefined)
    setModalDefaultTitle(undefined)
  }, [selectedGarageCar?.id])

  const defaultDate = useMemo(
    () => getDefaultExpenseDate(viewYear, viewMonth, selectedDay),
    [viewYear, viewMonth, selectedDay],
  )

  const monthExpenses = useMemo(
    () => sortExpensesByDate(filterExpensesByMonth(vehicleExpenses, viewYear, viewMonth)),
    [vehicleExpenses, viewYear, viewMonth],
  )

  const hasAnyVehicleExpenses = vehicleExpenses.length > 0

  const openCreateModal = (category?: ExpenseCategory) => {
    setEditingExpense(null)
    setModalDefaultCategory(category)
    setModalDefaultTitle(undefined)
    setShowModal(true)
  }

  const openEditModal = (expense: ExpenseRecord) => {
    setEditingExpense(expense)
    setModalDefaultCategory(undefined)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingExpense(null)
    setModalDefaultCategory(undefined)
    setModalDefaultTitle(undefined)
  }

  const handleMonthChange = (year: number, month: number) => {
    setViewYear(year)
    setViewMonth(month)

    if (isCurrentMonth(year, month)) {
      setSelectedDay(today.getDate())
      return
    }

    setSelectedDay(null)
  }

  const handleDaySelect = (day: number) => {
    setSelectedDay(day)
    openCreateModal()
  }

  const persistVehicleExpenses = (nextVehicleExpenses: ExpenseRecord[], savedRecord?: ExpenseRecord) => {
    if (!selectedGarageCar) return
    onSaveExpenses(
      mergeVehicleExpenses(allExpenses, selectedGarageCar.id, nextVehicleExpenses),
      savedRecord,
    )
  }

  const handleSaveExpense = (record: ExpenseRecord) => {
    if (!selectedGarageCar) return

    const recordWithVehicle = { ...record, vehicleId: selectedGarageCar.id }

    if (editingExpense) {
      persistVehicleExpenses(
        vehicleExpenses.map((expense) =>
          expense.id === editingExpense.id ? recordWithVehicle : expense,
        ),
        recordWithVehicle,
      )
      return
    }

    persistVehicleExpenses([recordWithVehicle, ...vehicleExpenses], recordWithVehicle)
  }

  const handleDelete = (id: string) => {
    persistVehicleExpenses(vehicleExpenses.filter((expense) => expense.id !== id))
    onDeleteExpense?.(id)
  }

  const listTitle = isCurrentMonth(viewYear, viewMonth)
    ? '📋 이번 달 지출 내역'
    : `📋 ${viewMonth + 1}월 지출 내역`

  if (!selectedGarageCar) {
    return (
      <div className="page ledger-page">
        <section className="card empty-state">
          <p>🚗</p>
          <h3>차량을 먼저 선택해 주세요</h3>
          <p className="muted">MY 탭에서 차량을 등록·선택하면 차계부를 사용할 수 있어요.</p>
        </section>
      </div>
    )
  }

  return (
    <div className="page ledger-page">
      <section className="card ledger-header-card">
        <h2>📝 차계부</h2>
        <p className="muted">
          <strong>{selectedGarageCar.nickname}</strong>의 주유·정비·주차 지출을 관리해요.
        </p>
      </section>

      {!hasAnyVehicleExpenses ? (
        <section className="card ledger-empty-card">
          <VehicleRecordEmpty
            buttonLabel="+ 첫 지출 기록 남기기"
            onAction={() => openCreateModal()}
          />
        </section>
      ) : (
        <>
          <ExpenseCalendar
            expenses={vehicleExpenses}
            viewYear={viewYear}
            viewMonth={viewMonth}
            selectedDay={selectedDay}
            onMonthChange={handleMonthChange}
            onDaySelect={handleDaySelect}
          />

          <ExpenseStatsCard
            expenses={vehicleExpenses}
            viewYear={viewYear}
            viewMonth={viewMonth}
            period={statsPeriod}
            onPeriodChange={setStatsPeriod}
          />

          <button className="btn primary full ledger-add-btn" onClick={() => openCreateModal()} type="button">
            {getAddExpenseButtonLabel(viewYear, viewMonth)}
          </button>

          {statsPeriod === 'year' ? (
            <ExpenseYearMonthlySummary expenses={vehicleExpenses} viewYear={viewYear} />
          ) : (
            <section className="card expense-list-card">
              <div className="expense-list-header">
                <h3>{listTitle}</h3>
              </div>
              {monthExpenses.length === 0 ? (
                <VehicleRecordEmpty
                  message={`${viewMonth + 1}월에 등록된 지출이 없어요.`}
                  hint="첫 기록을 추가해 보세요!"
                  buttonLabel="+ 지출 기록 남기기"
                  onAction={() => openCreateModal()}
                />
              ) : (
                <ul className="expense-list">
                  {monthExpenses.map((expense) => (
                    <li key={expense.id} className="expense-list-item">
                      <span
                        className={`expense-badge ${expense.category}`}
                        aria-label={EXPENSE_CATEGORY_LABELS[expense.category]}
                      >
                        {EXPENSE_CATEGORY_EMOJI[expense.category]}
                      </span>
                      <div className="expense-list-body">
                        <strong>
                          {formatExpenseListDate(expense.date)} · {expense.title}
                        </strong>
                        <span className="muted small expense-list-meta">
                          {EXPENSE_CATEGORY_LABELS[expense.category]}
                          {expense.category === 'maintenance' && expense.mileageKm > 0 && (
                            <> · 주행 {formatMileage(expense.mileageKm)}</>
                          )}
                        </span>
                      </div>
                      <div className="expense-list-right">
                        <span
                          className="expense-amount font-numeric"
                          aria-label={`지출 금액 ${formatCurrency(expense.amount)}`}
                        >
                          {formatCurrency(expense.amount)}
                        </span>
                        <div className="expense-list-actions">
                          <button
                            className="expense-icon-btn expense-edit-btn"
                            onClick={() => openEditModal(expense)}
                            type="button"
                            aria-label="지출 수정"
                          >
                            <Pencil size={16} strokeWidth={2} aria-hidden="true" />
                          </button>
                          <button
                            className="expense-icon-btn expense-delete-btn"
                            onClick={() => handleDelete(expense.id)}
                            type="button"
                            aria-label="지출 삭제"
                          >
                            <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}

      <ExpenseRecordModal
        open={showModal}
        selectedGarageCar={selectedGarageCar}
        viewYear={viewYear}
        viewMonth={viewMonth}
        defaultDate={defaultDate}
        defaultCategory={modalDefaultCategory}
        defaultTitle={modalDefaultTitle}
        editingExpense={editingExpense}
        onClose={closeModal}
        onSave={handleSaveExpense}
      />
    </div>
  )
}
