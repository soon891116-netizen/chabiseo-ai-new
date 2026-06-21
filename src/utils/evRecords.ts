import type { BatteryHistoryEntry, ChargingRecord, MyGarageCar } from '../types'
import { filterByVehicleId, migrateVehicleScopedItems } from './vehicleData'
import { DEFAULT_SELECTED_CAR_ID } from './garageCars'

export type SohTone = 'good' | 'warn' | 'low'

export function getSohTone(soh: number): SohTone {
  if (soh >= 90) return 'good'
  if (soh >= 80) return 'warn'
  return 'low'
}

export function getSohStatusLabel(soh: number): string {
  if (soh >= 90) return '우수'
  if (soh >= 80) return '양호'
  return '점검 권장'
}

export function resolveCurrentSohPercent(
  car: Pick<MyGarageCar, 'evBatterySoh'>,
  batteryHistory: BatteryHistoryEntry[],
): number {
  if (batteryHistory.length > 0) return batteryHistory[0].sohPercent
  return car.evBatterySoh ?? 96
}

export function createChargingRecordId(): string {
  return `charge-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function createBatteryHistoryId(): string {
  return `battery-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function getVehicleChargingRecords(
  records: ChargingRecord[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): ChargingRecord[] {
  return filterByVehicleId(records, vehicleId, fallbackVehicleId).sort((a, b) =>
    b.date.localeCompare(a.date),
  )
}

export function getVehicleBatteryHistory(
  entries: BatteryHistoryEntry[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): BatteryHistoryEntry[] {
  return filterByVehicleId(entries, vehicleId, fallbackVehicleId).sort((a, b) =>
    b.date.localeCompare(a.date),
  )
}

export function mergeVehicleChargingRecords(
  allRecords: ChargingRecord[],
  vehicleId: string,
  nextVehicleRecords: ChargingRecord[],
): ChargingRecord[] {
  const migrated = migrateVehicleScopedItems(allRecords, vehicleId)
  const others = migrated.filter((record) => record.vehicleId !== vehicleId)
  return [...others, ...nextVehicleRecords.map((record) => ({ ...record, vehicleId }))]
}

export function mergeVehicleBatteryHistory(
  allEntries: BatteryHistoryEntry[],
  vehicleId: string,
  nextVehicleEntries: BatteryHistoryEntry[],
): BatteryHistoryEntry[] {
  const migrated = migrateVehicleScopedItems(allEntries, vehicleId)
  const others = migrated.filter((entry) => entry.vehicleId !== vehicleId)
  return [...others, ...nextVehicleEntries.map((entry) => ({ ...entry, vehicleId }))]
}
