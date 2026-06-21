import { useMemo } from 'react'
import type { BatteryHistoryEntry, ChargingRecord, MyGarageCar } from '../types'
import { findGarageCar } from '../utils/garageCars'
import { getVehicleBatteryHistory, getVehicleChargingRecords } from '../utils/evRecords'
import {
  getVehicleExpenses,
  getVehicleMaintenanceNotes,
  getVehicleSchedules,
  migrateVehicleScopedItems,
} from '../utils/vehicleData'
import type { ExpenseRecord, MaintenanceNote, MaintenanceSchedule } from '../types'

export function useActiveVehicleData(
  selectedCarId: string,
  myCars: MyGarageCar[],
  expenses: ExpenseRecord[],
  notes: MaintenanceNote[],
  schedules: MaintenanceSchedule[],
  chargingRecords: ChargingRecord[] = [],
  batteryHistory: BatteryHistoryEntry[] = [],
) {
  const selectedGarageCar = useMemo(
    () => findGarageCar(myCars, selectedCarId),
    [myCars, selectedCarId],
  )

  const vehicleExpenses = useMemo(
    () => (selectedGarageCar ? getVehicleExpenses(expenses, selectedGarageCar.id) : []),
    [expenses, selectedGarageCar],
  )

  const vehicleNotes = useMemo(
    () => (selectedGarageCar ? getVehicleMaintenanceNotes(notes, selectedGarageCar.id) : []),
    [notes, selectedGarageCar],
  )

  const vehicleSchedules = useMemo(
    () => (selectedGarageCar ? getVehicleSchedules(schedules, selectedGarageCar.id) : []),
    [schedules, selectedGarageCar],
  )

  const vehicleChargingRecords = useMemo(
    () => (selectedGarageCar ? getVehicleChargingRecords(chargingRecords, selectedGarageCar.id) : []),
    [chargingRecords, selectedGarageCar],
  )

  const vehicleBatteryHistory = useMemo(
    () => (selectedGarageCar ? getVehicleBatteryHistory(batteryHistory, selectedGarageCar.id) : []),
    [batteryHistory, selectedGarageCar],
  )

  return {
    selectedGarageCar,
    vehicleExpenses,
    vehicleNotes,
    vehicleSchedules,
    vehicleChargingRecords,
    vehicleBatteryHistory,
  }
}

export function mergeVehicleExpenses(
  allExpenses: ExpenseRecord[],
  vehicleId: string,
  nextVehicleExpenses: ExpenseRecord[],
): ExpenseRecord[] {
  const migrated = migrateVehicleScopedItems(allExpenses, vehicleId)
  const others = migrated.filter((expense: ExpenseRecord) => expense.vehicleId !== vehicleId)
  return [...others, ...nextVehicleExpenses.map((expense) => ({ ...expense, vehicleId }))]
}

export function mergeVehicleSchedules(
  allSchedules: MaintenanceSchedule[],
  vehicleId: string,
  nextVehicleSchedules: MaintenanceSchedule[],
): MaintenanceSchedule[] {
  const migrated = migrateVehicleScopedItems(allSchedules, vehicleId)
  const others = migrated.filter((schedule: MaintenanceSchedule) => schedule.vehicleId !== vehicleId)
  return [...others, ...nextVehicleSchedules.map((schedule) => ({ ...schedule, vehicleId }))]
}
