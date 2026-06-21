import type { ExpenseCategory, ExpenseRecord } from '../types'
import { DEFAULT_SELECTED_CAR_ID } from './garageCars'
import { formatCurrency as formatCurrencyAmount, formatNumber } from './formatNumber'

const MOHAVE_1234 = 'mohave-1234'
const MOHAVE_5678 = 'mohave-5678'
const CARNIVAL_9012 = 'carnival-9012'

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  fuel: '주유',
  maintenance: '정비',
  parking: '주차',
}

export const EXPENSE_CATEGORY_EMOJI: Record<ExpenseCategory, string> = {
  fuel: '⛽',
  maintenance: '🔧',
  parking: '🅿️',
}

export const DEFAULT_EXPENSES: ExpenseRecord[] = [
  {
    id: 'sample-fuel-1',
    vehicleId: MOHAVE_1234,
    category: 'fuel',
    date: '2026-06-14',
    amount: 65000,
    mileageKm: 45230,
    title: 'GS칼텍스 주유',
  },
  {
    id: 'sample-parking-1',
    vehicleId: MOHAVE_1234,
    category: 'parking',
    date: '2026-06-12',
    amount: 3000,
    mileageKm: 45180,
    title: '공영주차장 주차비',
  },
  {
    id: 'sample-maintenance-1',
    vehicleId: MOHAVE_1234,
    category: 'maintenance',
    date: '2026-06-10',
    amount: 78000,
    mileageKm: 45100,
    title: '엔진오일 교체 정비',
  },
  {
    id: 'sample-fuel-2',
    vehicleId: MOHAVE_1234,
    category: 'fuel',
    date: '2026-06-08',
    amount: 72000,
    mileageKm: 44850,
    title: 'SK에너지 주유',
  },
  {
    id: 'sample-fuel-may-1',
    vehicleId: MOHAVE_1234,
    category: 'fuel',
    date: '2026-05-28',
    amount: 68000,
    mileageKm: 44500,
    title: 'GS칼텍스 주유',
  },
  {
    id: 'sample-maintenance-may-1',
    vehicleId: MOHAVE_1234,
    category: 'maintenance',
    date: '2026-05-15',
    amount: 91000,
    mileageKm: 44200,
    title: '타이어 교체 정비',
  },
  {
    id: 'sample-fuel-may-2',
    vehicleId: MOHAVE_1234,
    category: 'fuel',
    date: '2026-05-03',
    amount: 82000,
    mileageKm: 43800,
    title: 'SK에너지 주유',
  },
  {
    id: 'sample-fuel-mohave5678-1',
    vehicleId: MOHAVE_5678,
    category: 'fuel',
    date: '2026-06-11',
    amount: 61000,
    mileageKm: 61800,
    title: 'GS칼텍스 주유',
  },
  {
    id: 'sample-maintenance-mohave5678-1',
    vehicleId: MOHAVE_5678,
    category: 'maintenance',
    date: '2026-05-20',
    amount: 85000,
    mileageKm: 60500,
    title: '브레이크 패드 교체',
  },
  {
    id: 'sample-parking-carnival-1',
    vehicleId: CARNIVAL_9012,
    category: 'parking',
    date: '2026-06-05',
    amount: 5000,
    mileageKm: 53800,
    title: '마트 주차비',
  },
]

export function filterExpensesByVehicle(
  expenses: ExpenseRecord[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): ExpenseRecord[] {
  return expenses.filter((expense) => (expense.vehicleId ?? fallbackVehicleId) === vehicleId)
}

export function formatCurrency(amount: number): string {
  return formatCurrencyAmount(amount)
}

export function formatExpenseListDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`)
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function getExpenseDaysInMonth(
  expenses: ExpenseRecord[],
  year: number,
  month: number,
): Set<number> {
  const days = new Set<number>()
  for (const expense of expenses) {
    const date = new Date(`${expense.date}T12:00:00`)
    if (date.getFullYear() === year && date.getMonth() === month) {
      days.add(date.getDate())
    }
  }
  return days
}

export interface MonthExpenseStats {
  total: number
  fuel: number
  maintenance: number
  parking: number
  count: number
}

export function getYearExpenseStats(expenses: ExpenseRecord[], year: number): MonthExpenseStats {
  const stats: MonthExpenseStats = {
    total: 0,
    fuel: 0,
    maintenance: 0,
    parking: 0,
    count: 0,
  }

  for (const expense of expenses) {
    const date = new Date(`${expense.date}T12:00:00`)
    if (date.getFullYear() !== year) continue

    stats.total += expense.amount
    stats[expense.category] += expense.amount
    stats.count += 1
  }

  return stats
}

export type ExpenseStatsPeriod = 'month' | 'year'

export interface YearMonthlyExpenseSummary {
  month: number
  total: number
  count: number
}

export function getYearMonthlySummaries(
  expenses: ExpenseRecord[],
  year: number,
): YearMonthlyExpenseSummary[] {
  const today = new Date()
  const lastMonth =
    year > today.getFullYear() ? -1 : year === today.getFullYear() ? today.getMonth() : 11

  if (lastMonth < 0) return []

  const summaries: YearMonthlyExpenseSummary[] = []
  for (let month = lastMonth; month >= 0; month -= 1) {
    const stats = getMonthExpenseStats(expenses, year, month)
    summaries.push({ month, total: stats.total, count: stats.count })
  }

  return summaries
}

export function getYearMonthlySummaryTitle(year: number): string {
  const today = new Date()
  return year === today.getFullYear() ? '올해 월별 지출 요약' : `${year}년 월별 지출 요약`
}

export function getCategoryPercentages(stats: MonthExpenseStats) {
  if (stats.total <= 0) {
    return { fuel: 0, maintenance: 0, parking: 0 }
  }

  return {
    fuel: Math.round((stats.fuel / stats.total) * 100),
    maintenance: Math.round((stats.maintenance / stats.total) * 100),
    parking: Math.round((stats.parking / stats.total) * 100),
  }
}

export function formatApproxCategoryPercent(amount: number, total: number): string {
  if (total <= 0 || amount <= 0) return '0%'

  const rawPercent = (amount / total) * 100
  const safePercent = Math.min(100, Math.max(0, rawPercent))

  if (safePercent > 0 && safePercent < 1) {
    const rounded = Math.round(safePercent * 10) / 10
    return `약 ${rounded.toFixed(1)}%`
  }

  return `약 ${Math.round(safePercent)}%`
}

export const EXPENSE_CATEGORY_ORDER: ExpenseCategory[] = ['fuel', 'maintenance', 'parking']

export function getMonthExpenseStats(
  expenses: ExpenseRecord[],
  year: number,
  month: number,
): MonthExpenseStats {
  const stats: MonthExpenseStats = {
    total: 0,
    fuel: 0,
    maintenance: 0,
    parking: 0,
    count: 0,
  }

  for (const expense of expenses) {
    const date = new Date(`${expense.date}T12:00:00`)
    if (date.getFullYear() !== year || date.getMonth() !== month) continue

    stats.total += expense.amount
    stats[expense.category] += expense.amount
    stats.count += 1
  }

  return stats
}

export function sortExpensesByDate(expenses: ExpenseRecord[]): ExpenseRecord[] {
  return [...expenses].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date)
    return b.id.localeCompare(a.id)
  })
}

export function defaultExpenseTitle(category: ExpenseCategory): string {
  switch (category) {
    case 'fuel':
      return '주유'
    case 'maintenance':
      return '정비'
    case 'parking':
      return '주차비'
  }
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

export function toDateString(year: number, month: number, day: number): string {
  const monthText = String(month + 1).padStart(2, '0')
  const dayText = String(day).padStart(2, '0')
  return `${year}-${monthText}-${dayText}`
}

export function isCurrentMonth(year: number, month: number): boolean {
  const today = new Date()
  return year === today.getFullYear() && month === today.getMonth()
}

export function getMonthRange(year: number, month: number): { min: string; max: string } {
  return {
    min: toDateString(year, month, 1),
    max: toDateString(year, month, getDaysInMonth(year, month)),
  }
}

export function getEditableDateRange(
  viewYear: number,
  viewMonth: number,
  selectedDate?: string,
): { min: string; max: string } {
  const range = getMonthRange(viewYear, viewMonth)
  let { min, max } = range

  if (selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
    if (selectedDate < min) min = selectedDate
    if (selectedDate > max) max = selectedDate
  }

  const today = new Date().toISOString().slice(0, 10)
  if (isCurrentMonth(viewYear, viewMonth) && max > today) {
    max = today
  }

  return { min, max }
}

export function getDefaultExpenseDate(
  year: number,
  month: number,
  selectedDay: number | null,
): string {
  const today = new Date()
  const daysInMonth = getDaysInMonth(year, month)

  if (selectedDay !== null) {
    return toDateString(year, month, Math.min(selectedDay, daysInMonth))
  }

  if (isCurrentMonth(year, month)) {
    return toDateString(year, month, today.getDate())
  }

  return toDateString(year, month, 1)
}

export function filterExpensesByMonth(
  expenses: ExpenseRecord[],
  year: number,
  month: number,
): ExpenseRecord[] {
  return expenses.filter((expense) => {
    const date = new Date(`${expense.date}T12:00:00`)
    return date.getFullYear() === year && date.getMonth() === month
  })
}

export function getMonthStatsTitle(year: number, month: number): string {
  return isCurrentMonth(year, month) ? '💰 이번 달 소비 통계' : `💰 ${month + 1}월 소비 통계`
}

export function getAddExpenseButtonLabel(year: number, month: number): string {
  return isCurrentMonth(year, month) ? '✍️ 오늘 지출 기록하기' : `✍️ ${month + 1}월 지출 기록하기`
}

export function getPreviousMonth(year: number, month: number): { year: number; month: number } {
  if (month === 0) {
    return { year: year - 1, month: 11 }
  }
  return { year, month: month - 1 }
}

export type MonthComparisonType = 'less' | 'more' | 'same'

export interface MonthComparisonResult {
  diff: number
  type: MonthComparisonType
  message: string
  currentTotal: number
  previousTotal: number
  currentLabel: string
  previousLabel: string
}

export function getMonthComparison(
  expenses: ExpenseRecord[],
  year: number,
  month: number,
): MonthComparisonResult {
  const previous = getPreviousMonth(year, month)
  const currentStats = getMonthExpenseStats(expenses, year, month)
  const previousStats = getMonthExpenseStats(expenses, previous.year, previous.month)
  const diff = Math.abs(currentStats.total - previousStats.total)

  const currentLabel = `${month + 1}월`
  const previousLabel = `${previous.month + 1}월`

  if (currentStats.total < previousStats.total) {
    return {
      diff,
      type: 'less',
      message: `지난달보다 ${formatNumber(diff)}원 덜 썼어요! 아주 잘하고 계세요 칭찬해요 👏`,
      currentTotal: currentStats.total,
      previousTotal: previousStats.total,
      currentLabel,
      previousLabel,
    }
  }

  if (currentStats.total > previousStats.total) {
    return {
      diff,
      type: 'more',
      message: `지난달보다 ${formatNumber(diff)}원 더 썼어요. 다음 달엔 조금만 줄여볼까요? 💪`,
      currentTotal: currentStats.total,
      previousTotal: previousStats.total,
      currentLabel,
      previousLabel,
    }
  }

  return {
    diff: 0,
    type: 'same',
    message: '지난달과 지출이 같아요! 꾸준히 관리하고 계시네요 ✨',
    currentTotal: currentStats.total,
    previousTotal: previousStats.total,
    currentLabel,
    previousLabel,
  }
}
