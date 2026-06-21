import { useEffect, useMemo, useState, type FormEvent } from 'react'
import type { FuelType, MyGarageCar } from '../types'
import { DEFAULT_EMERGENCY_SERVICE_LIMIT, FUEL_TYPE_LABELS } from '../types'
import { INSURANCE_COMPANY_LIST } from '../data/insuranceCompanies'
import OverlayActionFooter from './OverlayActionFooter'
import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import {
  buildBrandOptions,
  buildCarYearOptions,
  getBrandOptionLabel,
  isValidCarYear,
  normalizeManufacturerBrand,
  suggestBrandForModel,
  suggestFuelTypeForModel,
  type GarageCarRegistrationInput,
} from '../utils/garageCars'
import { FUEL_TYPE_OPTIONS, isElectricVehicle } from '../utils/evVehicle'
import { getGarageDispatchRemaining, getGarageDispatchTotal } from '../utils/garageInsurance'

interface GarageCarRegisterSheetProps {
  open: boolean
  mode: 'create' | 'edit'
  editingCar?: MyGarageCar | null
  activeCars: MyGarageCar[]
  deletedCarIds?: string[]
  listRevision?: number
  onClose: () => void
  onSubmit: (input: GarageCarRegistrationInput, carId?: string) => void
}

type FormState = {
  brand: string
  fuelType: FuelType
  model: string
  plateNumber: string
  carYear: string
  currentMileage: string
  purchaseMileage: string
  isUsedCar: boolean
  insuranceCompany: string
  insurancePolicyNumber: string
  freeDispatchTotal: number
  freeDispatchRemaining: number
}

const EMPTY_FORM: FormState = {
  brand: '기아',
  fuelType: 'ice',
  model: '',
  plateNumber: '',
  carYear: '',
  currentMileage: '',
  purchaseMileage: '',
  isUsedCar: false,
  insuranceCompany: '',
  insurancePolicyNumber: '',
  freeDispatchTotal: DEFAULT_EMERGENCY_SERVICE_LIMIT,
  freeDispatchRemaining: DEFAULT_EMERGENCY_SERVICE_LIMIT,
}

function formFromCar(car: MyGarageCar): FormState {
  const total = getGarageDispatchTotal(car)
  const remaining = getGarageDispatchRemaining(car)

  return {
    brand: normalizeManufacturerBrand(car.brand, car.model),
    fuelType: car.fuelType ?? 'ice',
    model: car.model,
    plateNumber: car.plateNumber,
    carYear: car.carYear ? String(car.carYear) : '',
    currentMileage: String(car.currentMileage),
    purchaseMileage:
      car.isUsedCar && car.purchaseMileage != null ? String(car.purchaseMileage) : '',
    isUsedCar: car.isUsedCar,
    insuranceCompany: car.insuranceCompany ?? '',
    insurancePolicyNumber: car.insurancePolicyNumber ?? '',
    freeDispatchTotal: total,
    freeDispatchRemaining: remaining,
  }
}

export default function GarageCarRegisterSheet({
  open,
  mode,
  editingCar,
  activeCars,
  deletedCarIds = [],
  listRevision = 0,
  onClose,
  onSubmit,
}: GarageCarRegisterSheetProps) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [brandTouched, setBrandTouched] = useState(false)
  const [fuelTouched, setFuelTouched] = useState(false)
  const isEdit = mode === 'edit'
  const isEvMode = isElectricVehicle({ fuelType: form.fuelType })

  const brandOptions = useMemo(
    () =>
      buildBrandOptions(activeCars, {
        editingCar: isEdit ? editingCar : null,
        deletedCarIds,
      }),
    [activeCars, deletedCarIds, isEdit, editingCar, listRevision],
  )
  const carYearOptions = useMemo(() => buildCarYearOptions(), [])

  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) {
      setForm(EMPTY_FORM)
      setError(null)
      setBrandTouched(false)
      setFuelTouched(false)
      return
    }

    if (isEdit && editingCar) {
      setForm(formFromCar(editingCar))
      setBrandTouched(true)
      setFuelTouched(true)
      return
    }

    setForm({
      ...EMPTY_FORM,
      brand: brandOptions[0] ?? '기아',
    })
    setBrandTouched(false)
  }, [open, isEdit, editingCar, brandOptions])

  useEffect(() => {
    if (!open) return

    const normalizedBrand = normalizeManufacturerBrand(form.brand, form.model)
    if (brandOptions.includes(normalizedBrand)) return

    setForm((prev) => ({
      ...prev,
      brand: brandOptions[0] ?? '기아',
    }))
  }, [open, brandOptions, form.brand, form.model])

  if (!open) return null

  const handleModelChange = (model: string) => {
    setForm((prev) => ({
      ...prev,
      model,
      brand: brandTouched ? prev.brand : suggestBrandForModel(model, prev.brand),
      fuelType: fuelTouched ? prev.fuelType : suggestFuelTypeForModel(model, prev.fuelType),
    }))
  }

  const adjustDispatchRemaining = (delta: number) => {
    setForm((prev) => {
      const nextRemaining = Math.max(0, Math.min(prev.freeDispatchTotal, prev.freeDispatchRemaining + delta))
      return { ...prev, freeDispatchRemaining: nextRemaining }
    })
  }

  const handleDispatchTotalChange = (value: string) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return

    setForm((prev) => {
      const total = Math.max(1, Math.min(99, parsed))
      return {
        ...prev,
        freeDispatchTotal: total,
        freeDispatchRemaining: Math.min(prev.freeDispatchRemaining, total),
      }
    })
  }

  const handleDispatchRemainingChange = (value: string) => {
    const parsed = Number(value)
    if (!Number.isFinite(parsed)) return

    setForm((prev) => ({
      ...prev,
      freeDispatchRemaining: Math.max(0, Math.min(prev.freeDispatchTotal, parsed)),
    }))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    const brand = form.brand.trim()
    const model = form.model.trim()
    const plateNumber = form.plateNumber.trim()
    const carYear = Number(form.carYear)
    const currentMileage = Number(form.currentMileage.replace(/,/g, ''))
    const purchaseMileageInput = form.purchaseMileage.trim()
    const purchaseMileage = purchaseMileageInput
      ? Number(purchaseMileageInput.replace(/,/g, ''))
      : undefined

    if (!brand) {
      setError('제조사 / 브랜드를 선택해 주세요.')
      return
    }
    if (!model) {
      setError('차종 / 모델명을 입력해 주세요.')
      return
    }
    if (!plateNumber) {
      setError('차량 번호를 입력해 주세요.')
      return
    }
    if (!form.carYear.trim()) {
      setError('차량 연식을 선택하거나 입력해 주세요.')
      return
    }
    if (!isValidCarYear(carYear)) {
      setError('차량 연식을 1990년부터 내년까지 올바르게 입력해 주세요.')
      return
    }
    if (!Number.isFinite(currentMileage) || currentMileage < 0) {
      setError('현재 주행거리를 올바르게 입력해 주세요.')
      return
    }
    if (form.isUsedCar && purchaseMileageInput) {
      if (!Number.isFinite(purchaseMileage) || purchaseMileage! < 0) {
        setError('인수 당시 주행거리를 올바르게 입력해 주세요.')
        return
      }
      if (purchaseMileage! > currentMileage) {
        setError('인수 당시 주행거리는 현재 주행거리보다 클 수 없어요.')
        return
      }
    }

    const payload: GarageCarRegistrationInput = {
      brand,
      model,
      plateNumber,
      carYear,
      currentMileage,
      purchaseMileage: form.isUsedCar ? purchaseMileage : 0,
      isUsedCar: form.isUsedCar,
      fuelType: form.fuelType,
      insuranceCompany: form.insuranceCompany.trim() || undefined,
      insurancePolicyNumber: form.insurancePolicyNumber.trim() || undefined,
      freeDispatchTotal: form.freeDispatchTotal,
      freeDispatchRemaining: form.freeDispatchRemaining,
    }

    onSubmit(payload, isEdit ? editingCar?.id : undefined)
    onClose()
  }

  return (
    <div className="modal-overlay garage-sheet-overlay" onClick={onClose} role="presentation">
      <div
        className="garage-sheet card"
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="garage-sheet-title"
      >
        <div className="garage-sheet-handle" aria-hidden="true" />
        <OverlayHeader
          title={isEdit ? '차량 · 보험 정보 수정' : '새 차량 등록하기'}
          titleId="garage-sheet-title"
          onClose={onClose}
          className="garage-sheet-header"
        />
        <p className="garage-sheet-sub muted">
          {isEdit
            ? '차량별 보험 정보를 저장하면 홈 화면 가입 보험 섹션에 바로 반영돼요.'
            : '내 차고에 차량을 추가하면 홈 화면에서 바로 선택할 수 있어요.'}
        </p>

        <form className="garage-sheet-form" onSubmit={handleSubmit}>
          <label className="garage-sheet-field">
            <span>제조사 / 브랜드</span>
            <select
              value={form.brand}
              onChange={(event) => {
                setBrandTouched(true)
                setForm((prev) => ({ ...prev, brand: event.target.value }))
              }}
            >
              {brandOptions.map((brand) => (
                <option key={brand} value={brand}>
                  {getBrandOptionLabel(brand)}
                </option>
              ))}
            </select>
          </label>

          <label className="garage-sheet-field">
            <span>연료 타입</span>
            <select
              value={form.fuelType}
              onChange={(event) => {
                setFuelTouched(true)
                setForm((prev) => ({ ...prev, fuelType: event.target.value as FuelType }))
              }}
            >
              {FUEL_TYPE_OPTIONS.map((fuelType) => (
                <option key={fuelType} value={fuelType}>
                  {FUEL_TYPE_LABELS[fuelType]}
                </option>
              ))}
            </select>
          </label>

          {isEvMode && (
            <div className="garage-sheet-ev-banner" role="status">
              <strong>⚡ 전기차 전용 모드</strong>
              <p className="muted small">
                배터리 대시보드와 충전·배터리 관리 기록으로 전기차에 맞게 안내해 드릴게요.
              </p>
            </div>
          )}

          <label className="garage-sheet-field">
            <span>차종 / 모델명</span>
            <input
              type="text"
              placeholder={isEvMode ? '예: EV6, 아이오닉5, Model 3' : '예: 모하비, 카니발, 아반떼'}
              value={form.model}
              onChange={(event) => handleModelChange(event.target.value)}
            />
          </label>

          <label className="garage-sheet-field">
            <span>차량 번호</span>
            <input
              type="text"
              placeholder="예: 123가 4567"
              value={form.plateNumber}
              onChange={(event) => setForm((prev) => ({ ...prev, plateNumber: event.target.value }))}
            />
          </label>

          <label className="garage-sheet-field garage-sheet-field--year">
            <span>
              차량 연식 <span className="garage-sheet-required">*</span>
            </span>
            <select
              value={form.carYear}
              onChange={(event) => setForm((prev) => ({ ...prev, carYear: event.target.value }))}
              required
            >
              <option value="">연식을 선택해 주세요</option>
              {carYearOptions.map((year) => (
                <option key={year} value={String(year)}>
                  {year}년형
                </option>
              ))}
            </select>
            <input
              type="number"
              className="garage-sheet-year-input"
              min={1990}
              max={carYearOptions[0] ?? new Date().getFullYear() + 1}
              inputMode="numeric"
              placeholder="또는 연도 직접 입력 (예: 2017)"
              value={form.carYear}
              onChange={(event) => setForm((prev) => ({ ...prev, carYear: event.target.value }))}
              required
            />
            <span className="muted small garage-sheet-field-hint">
              정비 주기 계산에 꼭 필요한 정보예요.
            </span>
          </label>

          <label className="garage-sheet-field">
            <span>현재 주행거리 (km)</span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="예: 90000"
              value={form.currentMileage}
              onChange={(event) => setForm((prev) => ({ ...prev, currentMileage: event.target.value }))}
            />
          </label>

          <label className="garage-sheet-toggle">
            <span>중고차로 인수하셨나요?</span>
            <input
              type="checkbox"
              checked={form.isUsedCar}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  isUsedCar: event.target.checked,
                  purchaseMileage: event.target.checked ? prev.purchaseMileage : '',
                }))
              }
            />
          </label>

          {form.isUsedCar && (
            <label className="garage-sheet-field garage-sheet-field--used-mileage">
              <span>인수 당시 주행거리 (km)</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="예: 40000"
                value={form.purchaseMileage}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, purchaseMileage: event.target.value }))
                }
              />
              <span className="muted small garage-sheet-field-hint">
                중고차 인수 시점의 누적 주행거리를 입력해 주세요.
              </span>
            </label>
          )}

          <div className="garage-sheet-divider">
            <span>보험 정보</span>
          </div>

          <label className="garage-sheet-field">
            <span>가입 보험사</span>
            <select
              value={form.insuranceCompany}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, insuranceCompany: event.target.value }))
              }
            >
              <option value="">보험사를 선택해 주세요</option>
              {INSURANCE_COMPANY_LIST.map((company) => (
                <option key={company.name} value={company.name}>
                  {company.name}
                </option>
              ))}
            </select>
          </label>

          <label className="garage-sheet-field">
            <span>증권번호</span>
            <input
              type="text"
              placeholder="MY에서 입력해 주세요"
              value={form.insurancePolicyNumber}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, insurancePolicyNumber: event.target.value }))
              }
            />
          </label>

          <div className="garage-sheet-field">
            <div className="garage-sheet-stepper-header">
              <span>긴급출동 무료 횟수</span>
              <span className="muted small">+ / − 로 남은 횟수 조절</span>
            </div>
            <div className="emergency-stepper garage-sheet-stepper">
              <button
                className="stepper-btn"
                disabled={form.freeDispatchRemaining <= 0}
                onClick={() => adjustDispatchRemaining(-1)}
                type="button"
                aria-label="남은 횟수 1회 감소"
              >
                −
              </button>
              <div className="emergency-stepper-value">
                <strong>
                  {form.freeDispatchTotal}회 중 {form.freeDispatchRemaining}회 남음
                </strong>
                <span className="muted small">
                  {form.freeDispatchTotal - form.freeDispatchRemaining}회 사용
                </span>
              </div>
              <button
                className="stepper-btn"
                disabled={form.freeDispatchRemaining >= form.freeDispatchTotal}
                onClick={() => adjustDispatchRemaining(1)}
                type="button"
                aria-label="남은 횟수 1회 증가"
              >
                +
              </button>
            </div>
            <div className="garage-sheet-dispatch-inputs">
              <label className="garage-sheet-dispatch-field">
                <span className="muted small">총 횟수</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  inputMode="numeric"
                  value={form.freeDispatchTotal}
                  onChange={(event) => handleDispatchTotalChange(event.target.value)}
                />
              </label>
              <label className="garage-sheet-dispatch-field">
                <span className="muted small">남은 횟수</span>
                <input
                  type="number"
                  min={0}
                  max={form.freeDispatchTotal}
                  inputMode="numeric"
                  value={form.freeDispatchRemaining}
                  onChange={(event) => handleDispatchRemainingChange(event.target.value)}
                />
              </label>
            </div>
          </div>

          {error && <p className="garage-sheet-error">{error}</p>}

          <OverlayActionFooter
            onCancel={onClose}
            primaryLabel={isEdit ? '저장하기' : '등록 완료'}
            primaryType="submit"
            className="garage-sheet-submit-footer"
          />
        </form>
      </div>
    </div>
  )
}
