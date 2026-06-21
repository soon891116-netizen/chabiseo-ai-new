import type { MyGarageCar, FuelType } from '../types'
import { EV_SAMPLE_TEXTS, EV_TRANSLATOR_PLACEHOLDER } from '../data/evMaintenanceTerms'
import { getBrandOptionLabel, normalizeManufacturerBrand } from './garageCars'
import { isElectricVehicle, normalizeFuelType } from './evVehicle'

export const ICE_SAMPLE_TEXTS = [
  '로어암 부싱 교체해야 합니다',
  '브레이크 패드 마모가 심합니다',
  '타이밍벨트 교환 시기입니다',
] as const

export const ICE_TRANSLATOR_PLACEHOLDER = '예: 로어암 부싱 교체해야 합니다'

export function getMaintenanceSampleTexts(fuelType?: FuelType): readonly string[] {
  return normalizeFuelType(fuelType) === 'ev' ? EV_SAMPLE_TEXTS : ICE_SAMPLE_TEXTS
}

export function getMaintenanceTranslatorPlaceholder(fuelType?: FuelType): string {
  return normalizeFuelType(fuelType) === 'ev' ? EV_TRANSLATOR_PLACEHOLDER : ICE_TRANSLATOR_PLACEHOLDER
}

export function formatAiVehicleCostContext(car: MyGarageCar | null): string | null {
  if (!car) return null

  const brandLabel = getBrandOptionLabel(normalizeManufacturerBrand(car.brand, car.model))
  const modelLabel = car.model.trim() || car.nickname.trim()
  if (!modelLabel) return null

  if (isElectricVehicle(car)) {
    return `${modelLabel} · ${brandLabel} 전기차 기준으로 비용을 안내해 드려요.`
  }

  return `${modelLabel} · ${brandLabel} 기준으로 비용을 안내해 드려요.`
}
