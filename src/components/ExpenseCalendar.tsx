import { useMemo } from 'react'
import type { ExpenseRecord } from '../types'
import { getExpenseDaysInMonth } from '../utils/expenses'

interface ExpenseCalendarProps {
  expenses: ExpenseRecord[]
  viewYear: number
  viewMonth: number
  selectedDay: number | null
  onMonthChange: (year: number, month: number) => void
  onDaySelect: (day: number) => void
}

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토']

export default function ExpenseCalendar({
  expenses,
  viewYear,
  viewMonth,
  selectedDay,
  onMonthChange,
  onDaySelect,
}: ExpenseCalendarProps) {
  const today = new Date()

  const expenseDays = useMemo(
    () => getExpenseDaysInMonth(expenses, viewYear, viewMonth),
    [expenses, viewYear, viewMonth],
  )

  const monthLabel = `${viewYear}년 ${viewMonth + 1}월`

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells: Array<number | null> = []

    for (let i = 0; i < firstDay; i += 1) cells.push(null)
    for (let day = 1; day <= daysInMonth; day += 1) cells.push(day)

    while (cells.length % 7 !== 0) cells.push(null)

    return cells
  }, [viewYear, viewMonth])

  const moveMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    onMonthChange(next.getFullYear(), next.getMonth())
  }

  const isToday = (day: number) =>
    day === today.getDate() &&
    viewMonth === today.getMonth() &&
    viewYear === today.getFullYear()

  const isFutureDay = (day: number) => {
    const cellDate = new Date(viewYear, viewMonth, day)
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    return cellDate > todayStart
  }

  return (
    <section className="card expense-calendar-card">
      <div className="expense-calendar-header">
        <button className="calendar-nav-btn" onClick={() => moveMonth(-1)} type="button" aria-label="이전 달">
          ‹
        </button>
        <h3>{monthLabel}</h3>
        <button className="calendar-nav-btn" onClick={() => moveMonth(1)} type="button" aria-label="다음 달">
          ›
        </button>
      </div>

      <p className="muted small expense-calendar-hint">날짜를 눌러 그날 지출을 기록할 수 있어요.</p>

      <div className="expense-calendar-weekdays">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="expense-calendar-grid">
        {calendarCells.map((day, index) => {
          if (day === null) {
            return <span key={`empty-${index}`} className="calendar-day empty" aria-hidden="true" />
          }

          const hasExpense = expenseDays.has(day)
          const future = isFutureDay(day)

          return (
            <button
              key={`day-${day}`}
              type="button"
              disabled={future}
              className={`calendar-day ${isToday(day) ? 'today' : ''} ${hasExpense ? 'has-expense' : ''} ${selectedDay === day ? 'selected' : ''} ${future ? 'future' : ''}`}
              onClick={() => onDaySelect(day)}
              aria-label={`${viewMonth + 1}월 ${day}일${hasExpense ? ', 지출 있음' : ''}`}
            >
              <span className="calendar-day-number">{day}</span>
              <span className="calendar-day-dot-slot" aria-hidden="true">
                {hasExpense && <span className="calendar-expense-dot" />}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
