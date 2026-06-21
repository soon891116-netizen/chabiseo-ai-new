import type { FuelType, MaintenanceType, MyGarageCar } from '../types'

export const FUEL_TYPE_OPTIONS: FuelType[] = ['ice', 'ev', 'hybrid']

export const EV_EXCLUDED_MAINTENANCE_TYPES: MaintenanceType[] = ['engineOil', 'airFilter', 'battery']

export const EV_MAINTENANCE_LABEL_OVERRIDES: Partial<Record<MaintenanceType, string>> = {
  brake: '브레이크 · 감속기',
  inspection: '전기차 종합 점검',
  tire: '타이어 · 휠',
}

const MODEL_EV_HINTS = /EV6|EV9|아이오닉|쏘나타\s*하이브리드|K5\s*하이브리드|니로\s*EV|Model\s*[3SYX]|Bolt|ID\.?\s*\d|e-tron|EQ[ES]|iX\d?|i\d\s|폴스타|Zeekr|BYD/i
const MODEL_HYBRID_HINTS = /하이브리드|HEV|PHEV|Hybrid|Prius|프리우스/i

export function normalizeFuelType(value: FuelType | string | undefined): FuelType {
  if (value === 'ev' || value === 'hybrid' || value === 'ice') return value
  return 'ice'
}

export function isElectricVehicle(car: Pick<MyGarageCar, 'fuelType'> | null | undefined): boolean {
  return normalizeFuelType(car?.fuelType) === 'ev'
}

export function isHybridVehicle(car: Pick<MyGarageCar, 'fuelType'> | null | undefined): boolean {
  return normalizeFuelType(car?.fuelType) === 'hybrid'
}

export function inferFuelTypeFromModel(model: string, current?: FuelType): FuelType {
  const trimmed = model.trim()
  if (!trimmed) return current ?? 'ice'

  if (/EV\d|니로\s*EV|Model\s*[3SYX]|아이오닉\s*[5679]|캐스퍼\s*일렉트릭|코나\s*일렉트릭|포르쉐\s*타이칸/i.test(trimmed)) {
    return 'ev'
  }

  if (MODEL_HYBRID_HINTS.test(trimmed)) return 'hybrid'
  if (MODEL_EV_HINTS.test(trimmed)) return 'ev'

  return current ?? 'ice'
}

export function getDefaultEvBatteryMetrics(): Pick<
  MyGarageCar,
  'evBatteryLevel' | 'evBatterySoh' | 'evEstimatedRangeKm'
> {
  return {
    evBatteryLevel: 78,
    evBatterySoh: 96,
    evEstimatedRangeKm: 320,
  }
}

export function resolveEvBatteryMetrics(car: MyGarageCar): {
  batteryLevel: number
  batterySoh: number
  estimatedRangeKm: number
} {
  const defaults = getDefaultEvBatteryMetrics()

  return {
    batteryLevel: clampPercent(car.evBatteryLevel ?? defaults.evBatteryLevel!),
    batterySoh: clampPercent(car.evBatterySoh ?? defaults.evBatterySoh!),
    estimatedRangeKm: Math.max(0, car.evEstimatedRangeKm ?? defaults.evEstimatedRangeKm!),
  }
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)))
}

export function filterMaintenanceItemsForFuelType<T extends { type: MaintenanceType; label: string }>(
  items: T[],
  fuelType: FuelType | undefined,
): T[] {
  if (normalizeFuelType(fuelType) !== 'ev') return items

  return items
    .filter((item) => !EV_EXCLUDED_MAINTENANCE_TYPES.includes(item.type))
    .map((item) => {
      const override = EV_MAINTENANCE_LABEL_OVERRIDES[item.type]
      return override ? { ...item, label: override } : item
    })
}

export type EvCheatKeyTipId = 'charging-error' | 'ev-fire'

export type EvChargingErrorStepId = 'self' | 'system' | 'emergency'

export interface EvChargingErrorStep {
  id: EvChargingErrorStepId
  label: string
  shortLabel: string
  summary: string
  steps: string[]
}

export const EV_CHARGING_ERROR_STEPS: EvChargingErrorStep[] = [
  {
    id: 'self',
    label: '1단계: 셀프 해결',
    shortLabel: '1단계: 셀프 해결',
    summary: '먼저 현장에서 직접 확인해 볼 수 있는 방법이에요.',
    steps: [
      '충전 케이블을 완전히 분리한 뒤 10초 기다려 다시 연결해 주세요.',
      '차량과 충전기 커넥터에 이물질이 없는지 확인해 주세요.',
      '급속·완속을 바꿔 한 번 더 시도해 보세요.',
    ],
  },
  {
    id: 'system',
    label: '2단계: 시스템 확인',
    shortLabel: '2단계: 시스템 확인',
    summary: '충전기와 차량 시스템 상태를 함께 점검해 주세요.',
    steps: [
      '충전기 화면의 오류 코드가 있다면 사진으로 남겨 두세요.',
      '차량 디스플레이의 충전 상태와 배터리 잔량을 확인해 주세요.',
      '같은 충전기에서 재시도해도 안 되면 다른 충전기도 테스트해 보세요.',
    ],
  },
  {
    id: 'emergency',
    label: '3단계: 긴급 통화',
    shortLabel: '3단계: 긴급 통화',
    summary: '셀프 해결이 어려울 때는 바로 도움을 요청하세요.',
    steps: [
      '충전소 운영사 고객센터(1600-4080)에 오류 코드를 알려 주세요.',
      '차량 이동이 필요하면 아래 보험사 전화 연결을 이용해 주세요.',
      '안전이 걱정되면 즉시 119에 연락해 주세요.',
    ],
  },
]

export interface EvCheatKeyTipContent {
  title: string
  summary: string
  steps: string[]
}

export const EV_CHEAT_KEY_TIPS: Record<Exclude<EvCheatKeyTipId, 'charging-error'>, EvCheatKeyTipContent> = {
  'ev-fire': {
    title: '전기차 화재 대처법',
    summary: '연기·타는 냄새·이상 발열이 느껴지면 즉시 안전을 최우선으로 대처해 주세요.',
    steps: [
      '즉시 차량에서 내리고, 주변 사람도 함께 대피시켜 주세요.',
      '119에 신고하고, 차량 위치와 번호판을 알려 주세요.',
      '직접 소화하지 마세요. 전기차 화재는 전문 대응이 필요해요.',
    ],
  },
}
