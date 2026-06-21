import type { ExpenseRecord, FuelType, MaintenanceNote, MaintenanceSchedule } from '../types'
import { DEFAULT_SELECTED_CAR_ID } from './garageCars'
import { normalizeFuelType } from './evVehicle'

type VehicleScoped = { vehicleId?: string }

export function withVehicleId<T extends VehicleScoped>(
  item: T,
  vehicleId: string,
): T & { vehicleId: string } {
  return { ...item, vehicleId: item.vehicleId ?? vehicleId }
}

export function migrateVehicleScopedItems<T extends VehicleScoped>(
  items: T[],
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): Array<T & { vehicleId: string }> {
  return items.map((item) => withVehicleId(item, fallbackVehicleId))
}

export function filterByVehicleId<T extends VehicleScoped>(
  items: T[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): Array<T & { vehicleId: string }> {
  return migrateVehicleScopedItems(items, fallbackVehicleId).filter(
    (item) => item.vehicleId === vehicleId,
  )
}

export function upsertVehicleItems<T extends VehicleScoped & { id?: string; type?: string }>(
  allItems: T[],
  vehicleId: string,
  vehicleItems: T[],
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
  matchKey: (item: T) => string = (item) => item.id ?? '',
): T[] {
  const migrated = migrateVehicleScopedItems(allItems, fallbackVehicleId)
  const vehicleKeySet = new Set(vehicleItems.map(matchKey))
  const others = migrated.filter((item) => item.vehicleId !== vehicleId || !vehicleKeySet.has(matchKey(item)))
  return [...others, ...vehicleItems.map((item) => withVehicleId(item, vehicleId))]
}

export function upsertVehicleSchedules(
  allSchedules: MaintenanceSchedule[],
  vehicleId: string,
  vehicleSchedules: MaintenanceSchedule[],
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): MaintenanceSchedule[] {
  const migrated = migrateVehicleScopedItems(allSchedules, fallbackVehicleId)
  const others = migrated.filter((schedule) => schedule.vehicleId !== vehicleId)
  return [...others, ...vehicleSchedules.map((schedule) => withVehicleId(schedule, vehicleId))]
}

export function getVehicleExpenses(
  expenses: ExpenseRecord[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): ExpenseRecord[] {
  return filterByVehicleId(expenses, vehicleId, fallbackVehicleId)
}

export function getVehicleMaintenanceNotes(
  notes: MaintenanceNote[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): MaintenanceNote[] {
  return filterByVehicleId(notes, vehicleId, fallbackVehicleId)
}

export function getVehicleSchedules(
  schedules: MaintenanceSchedule[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): MaintenanceSchedule[] {
  const filtered = filterByVehicleId(schedules, vehicleId, fallbackVehicleId)
  if (filtered.length > 0) return filtered
  return createDefaultSchedulesForVehicle(vehicleId)
}

export function createDefaultSchedulesForVehicle(
  vehicleId: string,
  fuelType: FuelType = 'ice',
): MaintenanceSchedule[] {
  const normalizedFuelType = normalizeFuelType(fuelType)

  if (normalizedFuelType === 'ev') {
    return [
      { vehicleId, type: 'tire', intervalKm: 40000, intervalMonths: 24, lastServiceKm: 0, lastServiceDate: '' },
      { vehicleId, type: 'brake', intervalKm: 50000, intervalMonths: 24, lastServiceKm: 0, lastServiceDate: '' },
      { vehicleId, type: 'inspection', intervalKm: 30000, intervalMonths: 12, lastServiceKm: 0, lastServiceDate: '' },
    ]
  }

  return [
    { vehicleId, type: 'engineOil', intervalKm: 10000, intervalMonths: 6, lastServiceKm: 0, lastServiceDate: '' },
    { vehicleId, type: 'tire', intervalKm: 40000, intervalMonths: 24, lastServiceKm: 0, lastServiceDate: '' },
    { vehicleId, type: 'battery', intervalKm: 60000, intervalMonths: 36, lastServiceKm: 0, lastServiceDate: '' },
    { vehicleId, type: 'airFilter', intervalKm: 20000, intervalMonths: 12, lastServiceKm: 0, lastServiceDate: '' },
  ]
}

export function removeVehicleScopedData<T extends VehicleScoped>(
  items: T[],
  vehicleId: string,
  fallbackVehicleId = DEFAULT_SELECTED_CAR_ID,
): Array<T & { vehicleId: string }> {
  return migrateVehicleScopedItems(items, fallbackVehicleId).filter(
    (item) => item.vehicleId !== vehicleId,
  )
}
