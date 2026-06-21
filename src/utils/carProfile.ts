import type { MyGarageCar } from '../types'
import { coerceMileage, formatNumber } from './formatNumber'

export type CarProfileData = {
  carYear: number
  purchasedMileage: number
  currentMileage: number
}

export type CarProfileMetrics = CarProfileData & {
  drivenDistance: number
  carAge: number
}

export type UsedCarBriefingBanner = {
  title: string
  body: string
  checklist: string[]
}

const LOW_MILEAGE_CHECKLIST = [
  '타이어 공기압 체크',
  '워셔액 보충',
  '와이퍼 상태 점검',
] as const

const MID_MILEAGE_CHECKLIST = [
  '미션오일 상태 확인',
  '브레이크 패드 점검',
  '엔진오일 교체 주기 확인',
] as const

const HIGH_MILEAGE_CHECKLIST = [
  '냉각수 상태 확인',
  '하체 노후 부품 점검',
  '연료 필터 교체 고려',
] as const

type MileageChecklistTier = 'low' | 'mid' | 'high'

type MileageChecklistDefinition = {
  label: string
  tier: MileageChecklistTier
  order: number
}

const MILEAGE_CHECKLIST_ITEMS: MileageChecklistDefinition[] = [
  ...LOW_MILEAGE_CHECKLIST.map((label, order) => ({ label, tier: 'low' as const, order })),
  ...MID_MILEAGE_CHECKLIST.map((label, order) => ({ label, tier: 'mid' as const, order })),
  ...HIGH_MILEAGE_CHECKLIST.map((label, order) => ({ label, tier: 'high' as const, order })),
]

function scoreLowMileageItem(currentMileage: number): number {
  if (currentMileage < 50000) {
    return 120 + (50000 - currentMileage) / 1000
  }

  return Math.max(0, 45 - (currentMileage - 50000) / 2500)
}

function scoreMidMileageItem(currentMileage: number, carAge: number): number {
  const distanceFrom100k = Math.abs(currentMileage - 100000)
  let score = Math.max(0, 105 - distanceFrom100k / 900)

  if (currentMileage >= 50000 && currentMileage < 150000) {
    score += 28
  }

  if (currentMileage < 50000) {
    score *= 0.2
  }

  if (currentMileage >= 150000) {
    score *= 0.35
  }

  if (carAge >= 8) score += 10
  if (carAge >= 12) score += 8

  return score
}

function scoreHighMileageItem(currentMileage: number, carAge: number): number {
  if (currentMileage >= 150000) {
    return 95 + Math.min(25, (currentMileage - 150000) / 4000) + (carAge >= 10 ? 12 : 0)
  }

  let score = Math.max(0, (currentMileage - 115000) / 350)

  if (carAge >= 12) score += 18
  else if (carAge >= 9) score += 10

  return score
}

export function getPersonalizedMileageChecklist(metrics: CarProfileMetrics): string[] {
  const { currentMileage, carAge } = metrics

  return MILEAGE_CHECKLIST_ITEMS.map(({ label, tier, order }) => {
    let score = 0

    if (tier === 'low') score = scoreLowMileageItem(currentMileage)
    else if (tier === 'mid') score = scoreMidMileageItem(currentMileage, carAge)
    else score = scoreHighMileageItem(currentMileage, carAge)

    return { label, score, order }
  })
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, 3)
    .map((item) => item.label)
}

export const DEMO_CAR_PROFILE: CarProfileData = {
  carYear: 2017,
  purchasedMileage: 40000,
  currentMileage: 90000,
}

export const CURRENT_CALENDAR_YEAR = 2026

export function computeDrivenDistance(
  currentMileage?: number | null,
  purchasedMileage?: number | null,
): number {
  const current = coerceMileage(currentMileage ?? 0)
  const purchased = coerceMileage(purchasedMileage ?? 0)
  return Math.max(0, current - purchased)
}

export function isCarProfileReady(profile: CarProfileMetrics | null | undefined): profile is CarProfileMetrics {
  if (!profile) return false
  return (
    Number.isFinite(profile.currentMileage) &&
    Number.isFinite(profile.purchasedMileage) &&
    Number.isFinite(profile.drivenDistance) &&
    Number.isFinite(profile.carAge)
  )
}

export function computeCarAgeYears(carYear: number, currentYear = CURRENT_CALENDAR_YEAR): number {
  const normalizedYear = coerceMileage(carYear)
  if (normalizedYear <= 0) return 1
  return Math.max(1, currentYear - normalizedYear)
}

export function computeCarProfileMetrics(
  profile: Partial<CarProfileData> | null | undefined,
  currentYear = CURRENT_CALENDAR_YEAR,
): CarProfileMetrics {
  const currentMileage = coerceMileage(profile?.currentMileage ?? 0)
  const purchasedMileage = coerceMileage(profile?.purchasedMileage ?? 0)
  const carYear = profile?.carYear ?? CURRENT_CALENDAR_YEAR - 5

  return {
    carYear,
    currentMileage,
    purchasedMileage,
    drivenDistance: computeDrivenDistance(currentMileage, purchasedMileage),
    carAge: computeCarAgeYears(carYear, currentYear),
  }
}

export function formatKmInMan(km: number): string {
  return formatNumber(km)
}

export function getUsedCarBriefingBanner(metrics: CarProfileMetrics): UsedCarBriefingBanner {
  const drivenLabel = `${formatKmInMan(metrics.drivenDistance)} km`
  const totalLabel = `${formatKmInMan(metrics.currentMileage)} km`

  return {
    title: `🛠️ 인수 후 ${drivenLabel} 주행 기념 체크!`,
    body: `쑤니님, 이 차와 벌써 ${drivenLabel}를 함께하셨네요! 누적 ${totalLabel}(${metrics.carAge}년 차) 시점에 꼭 확인해야 할 항목이에요. ✨`,
    checklist: getPersonalizedMileageChecklist(metrics),
  }
}

export function buildCarProfileFromGarage(car: MyGarageCar | null | undefined): CarProfileMetrics | null {
  if (!car) return null

  return computeCarProfileMetrics({
    carYear: car.carYear ?? CURRENT_CALENDAR_YEAR - 5,
    purchasedMileage: getAcquisitionMileageForCalculation(car),
    currentMileage: car.currentMileage ?? 0,
  })
}

export function getAcquisitionMileageForCalculation(
  car: Pick<MyGarageCar, 'isUsedCar' | 'purchaseMileage'>,
): number {
  if (!car.isUsedCar) return 0
  return car.purchaseMileage ?? 0
}

export const PURCHASE_MILEAGE_HINT_MESSAGE =
  '인수 당시 주행거리를 입력해주시면 더 정확한 정비 주기를 안내해 드려요! ✨'

export function needsPurchaseMileageHint(
  car: Pick<MyGarageCar, 'isUsedCar' | 'purchaseMileage'>,
): boolean {
  return car.isUsedCar && car.purchaseMileage == null
}

export function buildHomeCarProfile(
  overrides?: Partial<CarProfileData>,
  currentYear = CURRENT_CALENDAR_YEAR,
): CarProfileMetrics {
  return computeCarProfileMetrics(
    {
      ...DEMO_CAR_PROFILE,
      ...overrides,
    },
    currentYear,
  )
}
