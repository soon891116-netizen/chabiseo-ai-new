import type { MyGarageCar, FuelType } from '../types'
import { coerceMileage, formatMileage } from './formatNumber'
import { DEFAULT_EMERGENCY_SERVICE_LIMIT } from '../types'
import { CURRENT_CALENDAR_YEAR } from './carProfile'
import { getDefaultEvBatteryMetrics, inferFuelTypeFromModel, normalizeFuelType } from './evVehicle'

export const BASE_BRAND_OPTIONS = ['현대', '기아', '제네시스', '수입차', '기타'] as const
export const BRAND_OPTIONS = BASE_BRAND_OPTIONS

export const IMPORT_VEHICLE_BRAND = '수입차' as const

export type BrandOption = (typeof BASE_BRAND_OPTIONS)[number]

const DEPRECATED_MANUFACTURER_ALIASES: Record<string, BrandOption> = {
  모하비: '기아',
}

export function getBrandOptionLabel(brand: BrandOption | string): string {
  if (brand === IMPORT_VEHICLE_BRAND) return '수입차(외제차)'
  return brand
}

export function isImportVehicleBrand(brand: string | undefined): boolean {
  return brand?.trim() === IMPORT_VEHICLE_BRAND
}

const MODEL_BRAND_HINTS: Array<{ pattern: RegExp; brand: BrandOption }> = [
  { pattern: /모하비/i, brand: '기아' },
  { pattern: /카니발|쏘렌토|스포티지|K[3579]|셀토스|EV6|EV9|니로|레이|봉고/i, brand: '기아' },
  { pattern: /아반떼|쏘나타|그랜저|싼타페|투싼|팰리세이드|코나|베뉴|스타리아|포터|캐스퍼/i, brand: '현대' },
  { pattern: /제네시스|^G[789]0|GV\d|Electrified/i, brand: '제네시스' },
]

export function inferBrandFromModel(model: string): BrandOption {
  const trimmed = model.trim()
  if (!trimmed) return '기타'

  for (const hint of MODEL_BRAND_HINTS) {
    if (hint.pattern.test(trimmed)) return hint.brand
  }

  return '기타'
}

export function resolveStoredBrand(brand: string | undefined, model: string): string {
  const trimmed = brand?.trim()
  if (trimmed === IMPORT_VEHICLE_BRAND) return IMPORT_VEHICLE_BRAND
  if (trimmed && trimmed !== '기타') return trimmed
  const inferred = inferBrandFromModel(model)
  return inferred !== '기타' ? inferred : trimmed || '기타'
}

export function normalizeManufacturerBrand(brand: string | undefined, model: string): BrandOption {
  const resolved = resolveStoredBrand(brand, model)
  const aliased = DEPRECATED_MANUFACTURER_ALIASES[resolved]
  if (aliased) return aliased
  if (BASE_BRAND_OPTIONS.includes(resolved as BrandOption)) {
    return resolved as BrandOption
  }
  return '기타'
}

export function buildBrandOptions(
  activeCars: MyGarageCar[],
  options?: {
    editingCar?: MyGarageCar | null
    deletedCarIds?: string[]
  },
): BrandOption[] {
  const deletedIds = new Set(options?.deletedCarIds ?? [])

  const isActiveCar = (car: MyGarageCar) => {
    if (car.isDeleted) return false
    if (deletedIds.has(car.id)) return false
    return true
  }

  const availableBrands = new Set<BrandOption>(BASE_BRAND_OPTIONS)

  for (const car of activeCars) {
    if (!isActiveCar(car)) continue
    availableBrands.add(normalizeManufacturerBrand(car.brand, car.model))
  }

  if (options?.editingCar && isActiveCar(options.editingCar)) {
    availableBrands.add(normalizeManufacturerBrand(options.editingCar.brand, options.editingCar.model))
  }

  return BASE_BRAND_OPTIONS.filter((option) => availableBrands.has(option))
}

export const DEFAULT_MY_GARAGE_CARS: MyGarageCar[] = [
  {
    id: 'mohave-1234',
    nickname: '모하비 1234',
    brand: '기아',
    model: '모하비',
    plateNumber: '12가 1234',
    currentMileage: 90000,
    purchaseMileage: 40000,
    isUsedCar: true,
    carYear: 2017,
    insuranceCompany: '삼성화재',
    insurancePolicyNumber: '2024-SF-001234',
    freeDispatchTotal: 5,
    freeDispatchRemaining: 3,
  },
  {
    id: 'mohave-5678',
    nickname: '모하비 5678',
    brand: '기아',
    model: '모하비',
    plateNumber: '34나 5678',
    currentMileage: 62000,
    purchaseMileage: 28000,
    isUsedCar: true,
    carYear: 2019,
    insuranceCompany: '현대해상',
    freeDispatchTotal: 5,
    freeDispatchRemaining: 4,
  },
  {
    id: 'carnival-9012',
    nickname: '카니발 9012',
    brand: '기아',
    model: '카니발',
    plateNumber: '56다 9012',
    currentMileage: 54000,
    purchaseMileage: 54000,
    isUsedCar: false,
    carYear: 2021,
    insuranceCompany: 'KB손해보험',
    insurancePolicyNumber: '2025-KB-901245',
    freeDispatchTotal: 5,
    freeDispatchRemaining: 5,
  },
]

export function normalizeGarageCar(car: MyGarageCar): MyGarageCar {
  const brand = normalizeManufacturerBrand(car.brand, car.model)
  const freeDispatchTotal = car.freeDispatchTotal ?? DEFAULT_EMERGENCY_SERVICE_LIMIT
  const freeDispatchRemaining = Math.max(
    0,
    Math.min(freeDispatchTotal, car.freeDispatchRemaining ?? freeDispatchTotal),
  )
  const purchaseMileage = car.isUsedCar
    ? car.purchaseMileage != null && Number.isFinite(car.purchaseMileage)
      ? coerceMileage(car.purchaseMileage)
      : undefined
    : 0

  return {
    ...car,
    brand,
    fuelType: normalizeFuelType(car.fuelType),
    currentMileage: coerceMileage(car.currentMileage),
    purchaseMileage,
    isUsedCar: Boolean(car.isUsedCar),
    freeDispatchTotal,
    freeDispatchRemaining,
    insuranceCompany: car.insuranceCompany?.trim() || undefined,
    insurancePolicyNumber: car.insurancePolicyNumber?.trim() || undefined,
  }
}

export function normalizeGarageCars(cars: MyGarageCar[]): MyGarageCar[] {
  return cars.map(normalizeGarageCar)
}

export const DEFAULT_SELECTED_CAR_ID = DEFAULT_MY_GARAGE_CARS[0].id

export function getGarageCarLabel(car: MyGarageCar): string {
  return car.nickname
}

export function resolveGarageManufacturerLabel(garage: MyGarageCar): string {
  const storedBrand = garage.brand.trim()
  const model = garage.model.trim()

  if (storedBrand === IMPORT_VEHICLE_BRAND) {
    return '수입차(외제차)'
  }

  if (storedBrand && storedBrand !== '기타' && storedBrand !== model && storedBrand !== '모하비') {
    return getBrandOptionLabel(storedBrand)
  }

  const inferred = inferBrandFromModel(model)
  if (/모하비/i.test(model)) return '기아'
  if (inferred !== '기타') return getBrandOptionLabel(inferred)

  return 'SUV'
}

export function formatGarageVehicleContextLabel(garage: MyGarageCar): string {
  const manufacturer = resolveGarageManufacturerLabel(garage)
  const model = garage.model.trim()
  const year = garage.carYear ?? '—'
  return `${manufacturer} · ${model} · ${year}년식 · ${formatMileage(garage.currentMileage)}`
}

export function findGarageCar(cars: MyGarageCar[], carId: string): MyGarageCar | null {
  if (cars.length === 0) return null
  const car = cars.find((item) => item.id === carId) ?? cars[0]
  return normalizeGarageCar(car)
}

export function hasGarageCar(cars: MyGarageCar[], carId: string): boolean {
  return cars.some((car) => car.id === carId)
}

export function getPlateLast4(plateNumber: string): string {
  const digits = plateNumber.replace(/\D/g, '')
  if (digits.length >= 4) return digits.slice(-4)
  return plateNumber.replace(/\s/g, '').slice(-4) || '0000'
}

export function buildGarageNickname(model: string, plateNumber: string): string {
  return `${model.trim()} ${getPlateLast4(plateNumber)}`
}

export function createGarageCarId(): string {
  return `garage-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export type GarageCarRegistrationInput = {
  brand: string
  model: string
  plateNumber: string
  carYear: number
  currentMileage: number
  purchaseMileage?: number
  isUsedCar: boolean
  fuelType: FuelType
  insuranceCompany?: string
  insurancePolicyNumber?: string
  freeDispatchTotal?: number
  freeDispatchRemaining?: number
}

function clampDispatchValues(total: number, remaining: number) {
  const safeTotal = Math.max(1, Math.min(99, total))
  const safeRemaining = Math.max(0, Math.min(safeTotal, remaining))
  return { total: safeTotal, remaining: safeRemaining }
}

function resolvePurchaseMileage(input: GarageCarRegistrationInput): number | undefined {
  if (!input.isUsedCar) return 0

  if (input.purchaseMileage != null && Number.isFinite(input.purchaseMileage)) {
    return Math.max(0, input.purchaseMileage)
  }

  return undefined
}

function buildGarageCarFields(input: GarageCarRegistrationInput, id: string): MyGarageCar {
  const purchaseMileage = resolvePurchaseMileage(input)
  const model = input.model.trim()
  const brand = normalizeManufacturerBrand(input.brand, model)
  const { total, remaining } = clampDispatchValues(
    input.freeDispatchTotal ?? DEFAULT_EMERGENCY_SERVICE_LIMIT,
    input.freeDispatchRemaining ?? input.freeDispatchTotal ?? DEFAULT_EMERGENCY_SERVICE_LIMIT,
  )
  const insuranceCompany = input.insuranceCompany?.trim()
  const fuelType = normalizeFuelType(input.fuelType)
  const evDefaults = fuelType === 'ev' ? getDefaultEvBatteryMetrics() : {}

  return {
    id,
    nickname: buildGarageNickname(model, input.plateNumber),
    brand,
    model,
    plateNumber: input.plateNumber.trim(),
    currentMileage: input.currentMileage,
    purchaseMileage,
    isUsedCar: input.isUsedCar,
    carYear: input.carYear,
    fuelType,
    ...evDefaults,
    insuranceCompany: insuranceCompany || undefined,
    insurancePolicyNumber: input.insurancePolicyNumber?.trim() || undefined,
    freeDispatchTotal: total,
    freeDispatchRemaining: remaining,
  }
}

export function updateGarageCarMileage(
  cars: MyGarageCar[],
  carId: string,
  mileage: number,
): MyGarageCar[] {
  return cars.map((car) => (car.id === carId ? { ...car, currentMileage: mileage } : car))
}

export function createGarageCarFromInput(input: GarageCarRegistrationInput): MyGarageCar {
  return buildGarageCarFields(input, createGarageCarId())
}

export function updateGarageCarFromInput(
  cars: MyGarageCar[],
  carId: string,
  input: GarageCarRegistrationInput,
): MyGarageCar[] {
  return cars.map((car) => {
    if (car.id !== carId) return car

    const updated = buildGarageCarFields(input, car.id)
    const fuelType = normalizeFuelType(input.fuelType)

    if (fuelType === 'ev') {
      return {
        ...updated,
        evBatteryLevel: car.evBatteryLevel ?? updated.evBatteryLevel,
        evBatterySoh: car.evBatterySoh ?? updated.evBatterySoh,
        evEstimatedRangeKm: car.evEstimatedRangeKm ?? updated.evEstimatedRangeKm,
      }
    }

    return {
      ...updated,
      evBatteryLevel: undefined,
      evBatterySoh: undefined,
      evEstimatedRangeKm: undefined,
    }
  })
}

export function removeGarageCar(cars: MyGarageCar[], carId: string): MyGarageCar[] {
  return cars.filter((car) => car.id !== carId)
}

export function buildCarYearOptions(
  fromYear = 1990,
  toYear = CURRENT_CALENDAR_YEAR + 1,
): number[] {
  const years: number[] = []
  for (let year = toYear; year >= fromYear; year -= 1) {
    years.push(year)
  }
  return years
}

export function isValidCarYear(year: number): boolean {
  return Number.isInteger(year) && year >= 1990 && year <= CURRENT_CALENDAR_YEAR + 1
}

export function suggestFuelTypeForModel(model: string, currentFuelType: FuelType): FuelType {
  return inferFuelTypeFromModel(model, currentFuelType)
}

export function suggestBrandForModel(model: string, currentBrand: string): string {
  if (currentBrand === IMPORT_VEHICLE_BRAND) return IMPORT_VEHICLE_BRAND
  if (currentBrand && currentBrand !== '기타') return currentBrand
  const inferred = inferBrandFromModel(model)
  return inferred === '기타' ? currentBrand || '기타' : inferred
}
