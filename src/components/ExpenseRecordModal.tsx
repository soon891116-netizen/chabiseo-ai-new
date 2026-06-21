import { useEffect, useRef, useState } from 'react'
import type { ExpenseCategory, ExpenseRecord, MyGarageCar } from '../types'
import {
  EXPENSE_CATEGORY_EMOJI,
  EXPENSE_CATEGORY_LABELS,
  defaultExpenseTitle,
  isCurrentMonth,
} from '../utils/expenses'
import OverlayActionFooter from './OverlayActionFooter'
import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { formatMileageInput, parseFormattedNumber } from '../utils/formatNumber'
import {
  buildMaintenanceRecordTitle,
  MAINTENANCE_RECORD_ITEM_OPTIONS,
  resolveMaintenanceRecordItemFromTitle,
  type MaintenanceRecordItemOption,
} from '../utils/maintenance'

export type ExpenseRecordModalVariant = 'default' | 'maintenance-record'

const CATEGORIES: ExpenseCategory[] = ['fuel', 'maintenance', 'parking']
const MAX_DATE = new Date().toISOString().slice(0, 10)

interface ExpenseRecordModalProps {
  open: boolean
  selectedGarageCar: MyGarageCar | null
  viewYear: number
  viewMonth: number
  defaultDate: string
  defaultCategory?: ExpenseCategory
  defaultTitle?: string
  variant?: ExpenseRecordModalVariant
  editingExpense: ExpenseRecord | null
  onClose: () => void
  onSave: (record: ExpenseRecord) => void
}

function normalizeDateValue(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

function buildInitialDate(editingExpense: ExpenseRecord | null, defaultDate: string): string {
  if (editingExpense?.date) {
    return normalizeDateValue(editingExpense.date) || defaultDate
  }
  return normalizeDateValue(defaultDate) || MAX_DATE
}

interface ExpenseRecordFormProps {
  selectedGarageCar: MyGarageCar | null
  viewYear: number
  viewMonth: number
  defaultDate: string
  defaultCategory?: ExpenseCategory
  defaultTitle?: string
  variant: ExpenseRecordModalVariant
  editingExpense: ExpenseRecord | null
  onClose: () => void
  onSave: (record: ExpenseRecord) => void
}

function resolveInitialCategory(
  editingExpense: ExpenseRecord | null,
  defaultCategory?: ExpenseCategory,
): ExpenseCategory {
  return editingExpense?.category ?? defaultCategory ?? 'fuel'
}

function resolveInitialMileage(
  editingExpense: ExpenseRecord | null,
  defaultCategory: ExpenseCategory | undefined,
  selectedGarageCar: MyGarageCar | null,
  variant: ExpenseRecordModalVariant,
): string {
  if (editingExpense?.category === 'maintenance') {
    return formatMileageInput(editingExpense.mileageKm)
  }
  if (variant === 'maintenance-record' || resolveInitialCategory(editingExpense, defaultCategory) === 'maintenance') {
    return selectedGarageCar ? formatMileageInput(selectedGarageCar.currentMileage) : ''
  }
  return ''
}

function MaintenanceItemSelect({
  value,
  onChange,
}: {
  value: MaintenanceRecordItemOption
  onChange: (value: MaintenanceRecordItemOption) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [open])

  const selectedLabel =
    MAINTENANCE_RECORD_ITEM_OPTIONS.find((option) => option.value === value)?.label ?? '선택'

  return (
    <div ref={rootRef} className={`expense-modal-dropdown ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        id="maintenance-item-select"
        className="expense-modal-dropdown-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby="maintenance-item-label"
      >
        <span className="expense-modal-dropdown-value">{selectedLabel}</span>
        <span className="expense-modal-dropdown-chevron" aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <ul className="expense-modal-dropdown-menu" role="listbox" aria-labelledby="maintenance-item-label">
          {MAINTENANCE_RECORD_ITEM_OPTIONS.map((option) => (
            <li key={option.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={value === option.value}
                className={`expense-modal-dropdown-option ${value === option.value ? 'is-active' : ''}`}
                onClick={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ExpenseRecordForm({
  selectedGarageCar,
  viewYear,
  viewMonth,
  defaultDate,
  defaultCategory,
  defaultTitle,
  variant,
  editingExpense,
  onClose,
  onSave,
}: ExpenseRecordFormProps) {
  const dateInputRef = useRef<HTMLInputElement>(null)
  const isEditing = editingExpense !== null
  const isMaintenanceRecord = variant === 'maintenance-record'
  const initialCategory = isMaintenanceRecord
    ? 'maintenance'
    : resolveInitialCategory(editingExpense, defaultCategory)

  const [category, setCategory] = useState<ExpenseCategory>(initialCategory)
  const [amount, setAmount] = useState(
    editingExpense ? String(editingExpense.amount) : '',
  )
  const [mileageKm, setMileageKm] = useState(() =>
    resolveInitialMileage(editingExpense, defaultCategory, selectedGarageCar, variant),
  )
  const [title, setTitle] = useState(editingExpense?.title ?? defaultTitle ?? '')
  const [date, setDate] = useState(() => buildInitialDate(editingExpense, defaultDate))
  const initialMaintenanceItem = resolveMaintenanceRecordItemFromTitle(
    editingExpense?.title ?? defaultTitle ?? '',
  )
  const [maintenanceItem, setMaintenanceItem] = useState<MaintenanceRecordItemOption>(
    initialMaintenanceItem.option,
  )
  const [otherMaintenanceDetail, setOtherMaintenanceDetail] = useState(
    initialMaintenanceItem.otherDetail,
  )

  const needsMileage = category === 'maintenance'

  const modalTitle = isMaintenanceRecord
    ? '🛠️ 정비 기록 작성'
    : isEditing
      ? '✏️ 지출 수정'
      : isCurrentMonth(viewYear, viewMonth)
        ? '✍️ 오늘 지출 기록'
        : `✍️ ${viewMonth + 1}월 지출 기록`

  const helperText = isMaintenanceRecord
    ? '정비 날짜, 항목, 주행거리, 비용을 입력하면 내 차 정비 이력에 바로 저장돼요.'
    : needsMileage
      ? '정비비는 금액과 주행거리를 함께 입력해 주세요.'
      : '금액만 입력하면 바로 기록돼요. 간편하죠? 💕'

  const openDatePicker = () => {
    const input = dateInputRef.current
    if (!input) return

    input.focus()

    if (typeof input.showPicker === 'function') {
      try {
        input.showPicker()
      } catch {
        // 일부 브라우저는 사용자 제스처 직후에만 허용
      }
    }
  }

  const handleCategoryChange = (item: ExpenseCategory) => {
    setCategory(item)

    if (item === 'maintenance' && !mileageKm) {
      setMileageKm(
        editingExpense?.category === 'maintenance'
          ? formatMileageInput(editingExpense.mileageKm)
          : selectedGarageCar
            ? formatMileageInput(selectedGarageCar.currentMileage)
            : '',
      )
    }
  }

  const handleMileageChange = (value: string) => {
    const digits = value.replace(/[^\d]/g, '')
    setMileageKm(digits ? formatMileageInput(Number(digits)) : '')
  }

  const handleMileageBlur = () => {
    if (!mileageKm) return
    setMileageKm(formatMileageInput(parseFormattedNumber(mileageKm)))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount || !date || !selectedGarageCar) return

    const parsedMileage = parseFormattedNumber(mileageKm)
    if (needsMileage && parsedMileage <= 0) return

    const resolvedTitle = isMaintenanceRecord
      ? buildMaintenanceRecordTitle(maintenanceItem, otherMaintenanceDetail)
      : title.trim() || defaultExpenseTitle(category)

    if (isMaintenanceRecord && maintenanceItem === 'other' && !otherMaintenanceDetail.trim()) {
      return
    }

    onSave({
      id: editingExpense?.id ?? crypto.randomUUID(),
      vehicleId: selectedGarageCar.id,
      category,
      date,
      amount: Number(amount),
      mileageKm: needsMileage ? parsedMileage : 0,
      title: resolvedTitle,
    })

    onClose()
  }

  const mileageField = needsMileage ? (
    <label className="expense-modal-field expense-modal-field-mileage">
      주행거리 (km) *
      <input
        className="expense-modal-input"
        type="text"
        inputMode="numeric"
        placeholder="예: 90,000"
        value={mileageKm}
        onChange={(e) => handleMileageChange(e.target.value)}
        onBlur={handleMileageBlur}
        required
      />
    </label>
  ) : null

  const amountField = (
    <label className="expense-modal-field">
      금액 (원) *
      <input
        className="expense-modal-input"
        type="number"
        placeholder="예: 65000"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        min={0}
        required
      />
    </label>
  )

  const maintenanceItemField = (
    <>
      <div className="expense-modal-field expense-modal-field-dropdown">
        <span id="maintenance-item-label">정비 항목 *</span>
        <MaintenanceItemSelect
          value={maintenanceItem}
          onChange={(nextItem) => {
            setMaintenanceItem(nextItem)
            if (nextItem !== 'other') {
              setOtherMaintenanceDetail('')
            }
          }}
        />
      </div>

      {maintenanceItem === 'other' && (
        <label className="expense-modal-field expense-modal-field-sub">
          상세 정비 내용 *
          <input
            className="expense-modal-input"
            type="text"
            placeholder="예: 와이퍼 교체, 전구 교체"
            value={otherMaintenanceDetail}
            onChange={(event) => setOtherMaintenanceDetail(event.target.value)}
            required
          />
        </label>
      )}
    </>
  )

  const titleField = (
    <label className="expense-modal-field">
      메모 <span className="muted small">선택</span>
      <input
        className="expense-modal-input"
        type="text"
        placeholder="예: 엔진오일 교체, 타이어 교환"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
    </label>
  )

  return (
    <>
      <OverlayHeader
        title={
          <h3 id="expense-modal-title" className="overlay-header-title expense-modal-title">
            {modalTitle}
          </h3>
        }
        onClose={onClose}
      />
      <p className="expense-modal-desc">{helperText}</p>
      {isMaintenanceRecord && (
        <div className="expense-modal-guide-box">
          <p className="expense-modal-guide-tip">
            💡 단순 차량 용품 구매나 와이퍼 등 소모품 주기 추적이 필요 없는 일반 지출은 '차계부' 탭에
            기록하시면 더욱 정확한 지출 통계를 보실 수 있어요!
          </p>
        </div>
      )}

      <form className="expense-modal-form" onSubmit={handleSubmit}>
        {!isMaintenanceRecord && (
          <fieldset className="expense-category-fieldset">
            <legend>카테고리</legend>
            <div className="expense-category-chips">
              {CATEGORIES.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`expense-category-chip ${category === item ? 'active' : ''} ${item}`}
                  onClick={() => handleCategoryChange(item)}
                >
                  <span aria-hidden="true">{EXPENSE_CATEGORY_EMOJI[item]}</span>
                  {EXPENSE_CATEGORY_LABELS[item]}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="expense-modal-field">
          <label htmlFor="expense-date-input">날짜 *</label>
          <input
            ref={dateInputRef}
            id="expense-date-input"
            className="expense-modal-input expense-modal-input-date"
            type="date"
            value={date}
            max={MAX_DATE}
            onChange={(e) => setDate(e.target.value)}
            onClick={(e) => {
              e.stopPropagation()
              openDatePicker()
            }}
            onFocus={(e) => {
              e.stopPropagation()
            }}
            autoComplete="off"
            required
          />
        </div>

        {isMaintenanceRecord ? (
          <>
            {maintenanceItemField}
            {mileageField}
            {amountField}
          </>
        ) : (
          <>
            {amountField}
            {mileageField}
            {titleField}
          </>
        )}

        <OverlayActionFooter
          onCancel={onClose}
          primaryLabel={
            isMaintenanceRecord
              ? '정비 기록 저장하기 💕'
              : isEditing
                ? '저장하기 💕'
                : '기록 저장하기 💕'
          }
          primaryType="submit"
        />
      </form>
    </>
  )
}

export default function ExpenseRecordModal({
  open,
  selectedGarageCar,
  viewYear,
  viewMonth,
  defaultDate,
  defaultCategory,
  defaultTitle,
  variant = 'default',
  editingExpense,
  onClose,
  onSave,
}: ExpenseRecordModalProps) {
  useBodyScrollLock(open)

  if (!open) return null

  const formKey =
    editingExpense?.id ??
    `new-${variant}-${defaultDate}-${defaultCategory ?? 'fuel'}-${defaultTitle ?? ''}`

  return (
    <div className="modal-overlay expense-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="expense-modal"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-modal-title"
      >
        <ExpenseRecordForm
          key={formKey}
          selectedGarageCar={selectedGarageCar}
          viewYear={viewYear}
          viewMonth={viewMonth}
          defaultDate={defaultDate}
          defaultCategory={defaultCategory}
          defaultTitle={defaultTitle}
          variant={variant}
          editingExpense={editingExpense}
          onClose={onClose}
          onSave={onSave}
        />
      </div>
    </div>
  )
}
