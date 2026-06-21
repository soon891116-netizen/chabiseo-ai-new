import type { BatteryHistoryEntry, ChargingRecord, ExpenseRecord, MaintenanceNote, MaintenanceSchedule, MyGarageCar } from '../types'
import { DEFAULT_MAINTENANCE_NOTES } from './maintenance'
import { DEFAULT_EXPENSES } from './expenses'
import { DEFAULT_MY_GARAGE_CARS, removeGarageCar } from './garageCars'
import { removeVehicleScopedData } from './vehicleData'

export const GARAGE_STORAGE_KEYS = {
  cars: 'chabiseo-my-cars',
  expenses: 'chabiseo-expenses',
  notes: 'chabiseo-notes',
  schedules: 'chabiseo-schedules',
  chargingRecords: 'chabiseo-charging-records',
  batteryHistory: 'chabiseo-battery-history',
  deletedCarIds: 'chabiseo-deleted-car-ids',
} as const

export type GarageDeleteSnapshot = {
  myCars: MyGarageCar[]
  expenses: ExpenseRecord[]
  notes: MaintenanceNote[]
  schedules: MaintenanceSchedule[]
  chargingRecords: ChargingRecord[]
  batteryHistory: BatteryHistoryEntry[]
}

export type GarageDeleteResult = {
  success: boolean
  carId: string
  snapshot: GarageDeleteSnapshot
  deletedCarIds: string[]
}

export function readDeletedGarageCarIds(): string[] {
  try {
    const raw = localStorage.getItem(GARAGE_STORAGE_KEYS.deletedCarIds)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

export function markGarageCarDeleted(carId: string): string[] {
  const nextIds = [...new Set([...readDeletedGarageCarIds(), carId])]
  writeStorage(GARAGE_STORAGE_KEYS.deletedCarIds, nextIds)
  return nextIds
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function buildGarageDeleteSnapshot(
  carId: string,
  current: GarageDeleteSnapshot,
): GarageDeleteSnapshot {
  return {
    myCars: removeGarageCar(current.myCars, carId),
    expenses: removeVehicleScopedData(current.expenses, carId),
    notes: removeVehicleScopedData(current.notes, carId),
    schedules: removeVehicleScopedData(current.schedules, carId),
    chargingRecords: removeVehicleScopedData(current.chargingRecords, carId),
    batteryHistory: removeVehicleScopedData(current.batteryHistory, carId),
  }
}

export async function deleteGarageCarData(
  carId: string,
  current: GarageDeleteSnapshot,
): Promise<GarageDeleteResult> {
  console.debug('[garage-delete] api:start', {
    carId,
    beforeCount: current.myCars.length,
  })

  await Promise.resolve()

  const exists = current.myCars.some((car) => car.id === carId)
  if (!exists) {
    console.warn('[garage-delete] api:skip-not-found', { carId })
    return {
      success: false,
      carId,
      snapshot: current,
      deletedCarIds: readDeletedGarageCarIds(),
    }
  }

  try {
    const snapshot = buildGarageDeleteSnapshot(carId, current)
    const deletedCarIds = markGarageCarDeleted(carId)

    writeStorage(GARAGE_STORAGE_KEYS.cars, snapshot.myCars)
    writeStorage(GARAGE_STORAGE_KEYS.expenses, snapshot.expenses)
    writeStorage(GARAGE_STORAGE_KEYS.notes, snapshot.notes)
    writeStorage(GARAGE_STORAGE_KEYS.schedules, snapshot.schedules)
    writeStorage(GARAGE_STORAGE_KEYS.chargingRecords, snapshot.chargingRecords)
    writeStorage(GARAGE_STORAGE_KEYS.batteryHistory, snapshot.batteryHistory)

    console.debug('[garage-delete] api:success', {
      carId,
      afterCount: snapshot.myCars.length,
      deletedCarIds,
    })

    return {
      success: true,
      carId,
      snapshot,
      deletedCarIds,
    }
  } catch (error) {
    console.error('[garage-delete] api:error', { carId, error })
    return {
      success: false,
      carId,
      snapshot: current,
      deletedCarIds: readDeletedGarageCarIds(),
    }
  }
}

export function readGarageDeleteSnapshot(
  fallbackSchedules: MaintenanceSchedule[],
): GarageDeleteSnapshot {
  return {
    myCars: readStorage(GARAGE_STORAGE_KEYS.cars, DEFAULT_MY_GARAGE_CARS),
    expenses: readStorage(GARAGE_STORAGE_KEYS.expenses, DEFAULT_EXPENSES),
    notes: readStorage(GARAGE_STORAGE_KEYS.notes, DEFAULT_MAINTENANCE_NOTES),
    schedules: readStorage(GARAGE_STORAGE_KEYS.schedules, fallbackSchedules),
    chargingRecords: readStorage(GARAGE_STORAGE_KEYS.chargingRecords, []),
    batteryHistory: readStorage(GARAGE_STORAGE_KEYS.batteryHistory, []),
  }
}
