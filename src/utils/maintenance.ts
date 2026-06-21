import type { Car, ExpenseRecord, MaintenanceNote, MaintenanceSchedule, MaintenanceType, MyGarageCar } from '../types'
import { formatCurrency as formatCurrencyAmount, formatMileage, formatMileageCompact } from './formatNumber'
import { DEFAULT_SELECTED_CAR_ID } from './garageCars'
import { createDefaultSchedulesForVehicle } from './vehicleData'

export const MAINTENANCE_LABELS: Record<MaintenanceType, string> = {
  engineOil: '엔진오일',
  tire: '타이어',
  battery: '배터리',
  airFilter: '에어컨 필터',
  inspection: '종합 점검',
  brake: '브레이크',
}

export const ACTION_LABELS = {
  replace: '교환',
  inspect: '점검',
} as const

export const SCHEDULE_TYPES: MaintenanceType[] = [
  'engineOil',
  'tire',
  'battery',
  'airFilter',
]

export type MaintenanceRecordItemOption = 'engineOil' | 'tire' | 'battery' | 'airFilter' | 'other'

export const MAINTENANCE_RECORD_ITEM_OPTIONS: Array<{
  value: MaintenanceRecordItemOption
  label: string
}> = [
  { value: 'engineOil', label: '엔진오일' },
  { value: 'tire', label: '타이어' },
  { value: 'battery', label: '배터리' },
  { value: 'airFilter', label: '에어컨 필터' },
  { value: 'other', label: '기타 정비 (소모품 주기 미반영)' },
]

export function buildMaintenanceRecordTitle(
  option: MaintenanceRecordItemOption,
  otherDetail: string,
): string {
  if (option === 'other') {
    const detail = otherDetail.trim()
    return detail ? `기타 정비: ${detail}` : '기타 정비'
  }

  return `${MAINTENANCE_LABELS[option]} 교체`
}

export function resolveMaintenanceRecordItemFromTitle(title: string): {
  option: MaintenanceRecordItemOption
  otherDetail: string
} {
  const trimmed = title.trim()
  if (!trimmed) {
    return { option: 'engineOil', otherDetail: '' }
  }

  if (/^기타\s*정비/i.test(trimmed)) {
    return {
      option: 'other',
      otherDetail: trimmed.replace(/^기타\s*정비:?\s*/i, ''),
    }
  }

  for (const type of SCHEDULE_TYPES) {
    const label = MAINTENANCE_LABELS[type]
    if (trimmed.includes(label)) {
      return { option: type as MaintenanceRecordItemOption, otherDetail: '' }
    }
  }

  return { option: 'other', otherDetail: trimmed }
}

const MAINTENANCE_TYPE_PATTERNS: Array<{ type: MaintenanceType; patterns: RegExp[] }> = [
  {
    type: 'engineOil',
    patterns: [/엔진\s*오일|엔진오일|engine\s*oil|오일\s*교환|오일교환/i],
  },
  { type: 'tire', patterns: [/타이어|tire/i] },
  { type: 'battery', patterns: [/배터리|battery/i] },
  {
    type: 'airFilter',
    patterns: [/에어\s*컨|에어컨\s*필터|에어필터|히터\s*필터|air\s*filter|cabin\s*filter/i],
  },
  { type: 'brake', patterns: [/브레이크|brake|패드/i] },
]

export function inferMaintenanceTypeFromExpenseTitle(title: string): MaintenanceType | null {
  const normalized = title.trim()
  if (!normalized) return null

  for (const entry of MAINTENANCE_TYPE_PATTERNS) {
    if (entry.patterns.some((pattern) => pattern.test(normalized))) {
      return entry.type
    }
  }

  return null
}

export function canSyncMaintenanceFromExpense(expense: ExpenseRecord): boolean {
  if (expense.category !== 'maintenance') return false
  if (expense.mileageKm <= 0) return false

  const type = inferMaintenanceTypeFromExpenseTitle(expense.title)
  return type !== null && SCHEDULE_TYPES.includes(type)
}

export function maintenanceNoteFromExpense(expense: ExpenseRecord): MaintenanceNote | null {
  if (!canSyncMaintenanceFromExpense(expense)) return null

  const type = inferMaintenanceTypeFromExpenseTitle(expense.title)
  if (!type) return null

  return {
    id: `expense-note-${expense.id}`,
    vehicleId: expense.vehicleId,
    type,
    action: 'replace',
    date: expense.date,
    mileageKm: expense.mileageKm,
    cost: expense.amount,
    shopName: '',
    memo: expense.title.trim() || MAINTENANCE_LABELS[type],
  }
}

export function syncScheduleFromExpense(
  schedules: MaintenanceSchedule[],
  expense: ExpenseRecord,
  vehicleId: string,
): MaintenanceSchedule[] {
  if (!canSyncMaintenanceFromExpense(expense)) return schedules

  const type = inferMaintenanceTypeFromExpenseTitle(expense.title)
  if (!type || !SCHEDULE_TYPES.includes(type)) return schedules
  if ((expense.vehicleId ?? vehicleId) !== vehicleId) return schedules

  return schedules.map((schedule) =>
    schedule.type === type && (schedule.vehicleId ?? vehicleId) === vehicleId
      ? {
          ...schedule,
          vehicleId,
          lastServiceKm: expense.mileageKm,
          lastServiceDate: expense.date,
        }
      : schedule,
  )
}

export function syncMaintenanceNoteFromExpense(
  notes: MaintenanceNote[],
  expense: ExpenseRecord,
  vehicleId: string,
): MaintenanceNote[] {
  const linkedId = `expense-note-${expense.id}`
  const withoutLinked = notes.map(normalizeNote).filter((note) => note.id !== linkedId)
  const linkedNote = maintenanceNoteFromExpense(expense)

  if (!linkedNote) return withoutLinked
  if ((expense.vehicleId ?? vehicleId) !== vehicleId) return withoutLinked

  return [...withoutLinked, linkedNote]
}

export function removeMaintenanceSyncForExpense(
  notes: MaintenanceNote[],
  expenseId: string,
): MaintenanceNote[] {
  return notes.filter((note) => note.id !== `expense-note-${expenseId}`)
}

export function applyMaintenanceExpenseSync(
  schedules: MaintenanceSchedule[],
  notes: MaintenanceNote[],
  expense: ExpenseRecord,
  vehicleId: string,
): { schedules: MaintenanceSchedule[]; notes: MaintenanceNote[] } {
  return {
    schedules: syncScheduleFromExpense(schedules, expense, vehicleId),
    notes: syncMaintenanceNoteFromExpense(notes, expense, vehicleId),
  }
}

export const DEFAULT_SCHEDULES: MaintenanceSchedule[] = createDefaultSchedulesForVehicle(
  DEFAULT_SELECTED_CAR_ID,
)

export interface MaintenanceAlert {
  type: MaintenanceType
  label: string
  message: string
  urgency: 'soon' | 'overdue'
  daysLeft?: number
  kmLeft?: number
}

export interface MaintenanceItemStatus {
  type: MaintenanceType
  label: string
  schedule: MaintenanceSchedule
  kmLeft: number
  daysLeft: number | null
  remainingText: string
  isOverdue: boolean
  isDueWithinMonth: boolean
}

const MONTH_WARNING_DAYS = 30

function getScheduleDaysLeft(
  schedule: MaintenanceSchedule,
  car: Car,
  now = new Date(),
): number | null {
  const baseline = schedule.lastServiceDate || car.registeredAt.slice(0, 10)
  if (!baseline) return null

  const last = new Date(`${baseline}T00:00:00`)
  if (Number.isNaN(last.getTime())) return null

  const dueDate = new Date(last)
  dueDate.setMonth(dueDate.getMonth() + schedule.intervalMonths)
  return Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

export function formatRemainingText(kmLeft: number, daysLeft: number | null): string {
  if (daysLeft !== null && kmLeft >= 0 && daysLeft >= 0) {
    return `앞으로 ${formatMileageCompact(kmLeft)} 또는 ${daysLeft}일 남음`
  }

  if (kmLeft >= 0 && daysLeft === null) {
    return `앞으로 ${formatMileageCompact(kmLeft)} 남음`
  }

  if (kmLeft < 0 && daysLeft !== null && daysLeft >= 0) {
    return `주행 ${formatMileageCompact(Math.abs(kmLeft))} 초과 · 기간 ${daysLeft}일 남음`
  }

  if (kmLeft >= 0 && daysLeft !== null && daysLeft < 0) {
    return `앞으로 ${formatMileageCompact(kmLeft)} 남음 · 기간 ${Math.abs(daysLeft)}일 초과`
  }

  if (kmLeft < 0 && daysLeft !== null && daysLeft < 0) {
    return `주행 ${formatMileageCompact(Math.abs(kmLeft))} · 기간 ${Math.abs(daysLeft)}일 초과`
  }

  if (kmLeft < 0) {
    return `주행 ${formatMileageCompact(Math.abs(kmLeft))} 초과`
  }

  return `앞으로 ${formatMileageCompact(kmLeft)} 남음`
}

export function getMaintenanceItemStatuses(
  car: Car,
  schedules: MaintenanceSchedule[],
): MaintenanceItemStatus[] {
  const now = new Date()

  return SCHEDULE_TYPES.map((type) => {
    const schedule = schedules.find((s) => s.type === type) ?? {
      vehicleId: schedules[0]?.vehicleId ?? '',
      type,
      intervalKm: 0,
      intervalMonths: 0,
      lastServiceKm: 0,
      lastServiceDate: '',
    }

    const label = MAINTENANCE_LABELS[type]
    const kmSince = car.mileage - schedule.lastServiceKm
    const kmLeft = schedule.intervalKm - kmSince
    const daysLeft = getScheduleDaysLeft(schedule, car, now)
    const isOverdue = kmLeft <= 0 || (daysLeft !== null && daysLeft <= 0)
    const isDueWithinMonth =
      (daysLeft !== null && daysLeft <= MONTH_WARNING_DAYS) || kmLeft <= 2000

    return {
      type,
      label,
      schedule,
      kmLeft,
      daysLeft,
      remainingText: formatRemainingText(kmLeft, daysLeft),
      isOverdue,
      isDueWithinMonth: isOverdue || isDueWithinMonth,
    }
  })
}

export function needsMaintenanceAction(item: MaintenanceItemStatus): boolean {
  return item.isDueWithinMonth
}

export function getDefaultExpenseTitleForMaintenanceType(type: MaintenanceType): string {
  return `${MAINTENANCE_LABELS[type]} 교체`
}

export function getMaintenanceWarnings(items: MaintenanceItemStatus[]): MaintenanceItemStatus[] {
  return items.filter((item) => item.isDueWithinMonth)
}

export function getMaintenanceAlerts(
  car: Car,
  schedules: MaintenanceSchedule[]
): MaintenanceAlert[] {
  const alerts: MaintenanceAlert[] = []
  const now = new Date()

  for (const schedule of schedules) {
    const label = MAINTENANCE_LABELS[schedule.type]
    const kmSince = car.mileage - schedule.lastServiceKm
    const kmLeft = schedule.intervalKm - kmSince

    let daysLeft: number | undefined
    if (schedule.lastServiceDate) {
      const last = new Date(schedule.lastServiceDate)
      const dueDate = new Date(last)
      dueDate.setMonth(dueDate.getMonth() + schedule.intervalMonths)
      daysLeft = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    }

    const kmOverdue = kmLeft <= 0
    const timeOverdue = daysLeft !== undefined && daysLeft <= 0
    const kmSoon = kmLeft > 0 && kmLeft <= 2000
    const timeSoon = daysLeft !== undefined && daysLeft > 0 && daysLeft <= 30

    if (kmOverdue || timeOverdue) {
      alerts.push({
        type: schedule.type,
        label,
        message: kmOverdue
          ? `${label} 교환 시기가 ${formatMileageCompact(Math.abs(kmLeft))} 지났어요`
          : `${label} 교환 시기가 ${Math.abs(daysLeft!)}일 지났어요`,
        urgency: 'overdue',
        daysLeft,
        kmLeft,
      })
    } else if (kmSoon || timeSoon) {
      alerts.push({
        type: schedule.type,
        label,
        message: kmSoon
          ? `${label} 교환까지 약 ${formatMileageCompact(kmLeft)} 남았어요`
          : `${label} 교환까지 약 ${daysLeft}일 남았어요`,
        urgency: 'soon',
        daysLeft,
        kmLeft,
      })
    }
  }

  return alerts.sort((a, b) => {
    if (a.urgency !== b.urgency) return a.urgency === 'overdue' ? -1 : 1
    return (a.kmLeft ?? 99999) - (b.kmLeft ?? 99999)
  })
}

export function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function formatCurrency(n: number): string {
  return formatCurrencyAmount(n)
}

export function normalizeNote(note: MaintenanceNote): MaintenanceNote {
  return {
    ...note,
    action: note.action ?? 'replace',
    mileageKm: note.mileageKm ?? 0,
    cost: note.cost ?? 0,
  }
}

export function sortMaintenanceNotesByRecency(notes: MaintenanceNote[]): MaintenanceNote[] {
  return notes.map(normalizeNote).sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date)
    if (dateCompare !== 0) return dateCompare

    const mileageCompare = b.mileageKm - a.mileageKm
    if (mileageCompare !== 0) return mileageCompare

    return b.id.localeCompare(a.id)
  })
}

export type MaintenanceNoteDateGroup = {
  dateKey: string
  dateLabel: string
  notes: MaintenanceNote[]
}

export function formatMaintenanceDateLabel(date: string): string {
  const [yearText, monthText, dayText] = date.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)

  if (!year || !month || !day) return date

  return `${year}년 ${month}월 ${day}일`
}

export function groupMaintenanceNotesByDate(notes: MaintenanceNote[]): MaintenanceNoteDateGroup[] {
  const sorted = sortMaintenanceNotesByRecency(notes)
  const notesByDate = new Map<string, MaintenanceNote[]>()

  for (const note of sorted) {
    const existing = notesByDate.get(note.date)
    if (existing) {
      existing.push(note)
      continue
    }
    notesByDate.set(note.date, [note])
  }

  return [...notesByDate.entries()].map(([dateKey, groupedNotes]) => ({
    dateKey,
    dateLabel: formatMaintenanceDateLabel(dateKey),
    notes: groupedNotes,
  }))
}

export function getVisibleMaintenanceNoteGroups(
  groups: MaintenanceNoteDateGroup[],
  expanded: boolean,
  maxNotes = 5,
): { visibleGroups: MaintenanceNoteDateGroup[]; hasMore: boolean } {
  if (expanded) {
    return { visibleGroups: groups, hasMore: false }
  }

  let shownNotes = 0
  const visibleGroups: MaintenanceNoteDateGroup[] = []

  for (const group of groups) {
    visibleGroups.push(group)
    shownNotes += group.notes.length
    if (shownNotes >= maxNotes) break
  }

  const totalNotes = groups.reduce((sum, group) => sum + group.notes.length, 0)

  return {
    visibleGroups,
    hasMore: shownNotes < totalNotes,
  }
}

export function formatNoteSummary(note: MaintenanceNote): string {
  const n = normalizeNote(note)
  const km = n.mileageKm > 0 ? formatMileage(n.mileageKm) : 'km 미기록'
  return `${km} · ${MAINTENANCE_LABELS[n.type]} ${ACTION_LABELS[n.action]}`
}

export function getLastNoteByType(
  notes: MaintenanceNote[],
  type: MaintenanceType
): MaintenanceNote | null {
  const filtered = notes
    .map(normalizeNote)
    .filter((n) => n.type === type && n.mileageKm > 0)
    .sort((a, b) => b.mileageKm - a.mileageKm)
  return filtered[0] ?? null
}

export function syncScheduleFromNote(
  schedules: MaintenanceSchedule[],
  note: MaintenanceNote,
  vehicleId: string,
): MaintenanceSchedule[] {
  const n = normalizeNote(note)
  if (n.action !== 'replace') return schedules
  if (!SCHEDULE_TYPES.includes(n.type)) return schedules
  if ((n.vehicleId ?? vehicleId) !== vehicleId) return schedules

  return schedules.map((s) =>
    s.type === n.type && (s.vehicleId ?? vehicleId) === vehicleId
      ? { ...s, vehicleId, lastServiceKm: n.mileageKm, lastServiceDate: n.date }
      : s,
  )
}

export function garageCarToMaintenanceCar(garage: MyGarageCar): Car {
  return {
    id: garage.id,
    vehicleType: 'SUV',
    model: garage.model,
    year: garage.carYear ?? 2020,
    mileage: garage.currentMileage,
    registeredAt: new Date().toISOString(),
  }
}

export const DEFAULT_MAINTENANCE_NOTES: MaintenanceNote[] = [
  {
    id: 'note-mohave1234-oil',
    vehicleId: DEFAULT_SELECTED_CAR_ID,
    type: 'engineOil',
    action: 'replace',
    date: '2026-05-15',
    mileageKm: 89000,
    cost: 78000,
    shopName: '친절한 정비소',
    memo: '합성 엔진오일 교환',
  },
  {
    id: 'note-mohave5678-brake',
    vehicleId: 'mohave-5678',
    type: 'brake',
    action: 'replace',
    date: '2026-05-20',
    mileageKm: 60500,
    cost: 85000,
    shopName: '도심카센터',
    memo: '브레이크 패드 교체',
  },
]
