import { useMemo, useState } from 'react'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import MaintenanceAlertsPage from './pages/MaintenanceAlertsPage'
import AIPage from './pages/AIPage'
import MaintenanceNotesPage from './pages/MaintenanceNotesPage'
import MyPage from './pages/MyPage'
import GarageCarDeleteConfirmModal from './components/GarageCarDeleteConfirmModal'
import { useActiveVehicleData } from './hooks/useActiveVehicleData'
import { useLocalStorage } from './hooks/useLocalStorage'
import { mergeVehicleSchedules } from './hooks/useActiveVehicleData'
import { DEFAULT_MAINTENANCE_NOTES, removeMaintenanceSyncForExpense, syncMaintenanceNoteFromExpense, syncScheduleFromExpense } from './utils/maintenance'
import { getVehicleSchedules } from './utils/vehicleData'
import type { Car, BatteryHistoryEntry, ChargingRecord, ExpenseRecord, MaintenanceNote, MaintenanceSchedule, MyGarageCar, TabId, UserProfile } from './types'
import { DEFAULT_USER_PROFILE } from './types'
import { DEFAULT_EXPENSES } from './utils/expenses'
import {
  createGarageCarFromInput,
  DEFAULT_MY_GARAGE_CARS,
  DEFAULT_SELECTED_CAR_ID,
  hasGarageCar,
  normalizeGarageCars,
  updateGarageCarFromInput,
  updateGarageCarMileage,
  type GarageCarRegistrationInput,
} from './utils/garageCars'
import { deleteGarageCarData, readDeletedGarageCarIds } from './utils/garageCarDeletion'
import { mergeVehicleBatteryHistory, mergeVehicleChargingRecords } from './utils/evRecords'
import { patchGarageDispatchFromCarUpdate } from './utils/garageInsurance'
import { createDefaultSchedulesForVehicle, migrateVehicleScopedItems } from './utils/vehicleData'

export type AIMode = 'terms' | 'dashboard'

export type NavigateOptions = {
  aiMode?: AIMode
}

function seedSchedulesForAllCars(cars: MyGarageCar[]): MaintenanceSchedule[] {
  return cars.flatMap((car) => createDefaultSchedulesForVehicle(car.id, car.fuelType ?? 'ice'))
}

export default function App() {
  console.log('Rendering App...')

  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [aiMode, setAiMode] = useState<AIMode>('terms')
  const [car, setCar] = useLocalStorage<Car | null>('chabiseo-car', null)
  const [notes, setNotes] = useLocalStorage<MaintenanceNote[]>('chabiseo-notes', DEFAULT_MAINTENANCE_NOTES)
  const [expenses, setExpenses] = useLocalStorage<ExpenseRecord[]>('chabiseo-expenses', DEFAULT_EXPENSES)
  const [schedules, setSchedules] = useLocalStorage<MaintenanceSchedule[]>(
    'chabiseo-schedules',
    seedSchedulesForAllCars(DEFAULT_MY_GARAGE_CARS),
  )
  const [chargingRecords, setChargingRecords] = useLocalStorage<ChargingRecord[]>(
    'chabiseo-charging-records',
    [],
  )
  const [batteryHistory, setBatteryHistory] = useLocalStorage<BatteryHistoryEntry[]>(
    'chabiseo-battery-history',
    [],
  )
  const [myCars, setMyCars] = useLocalStorage<MyGarageCar[]>('chabiseo-my-cars', DEFAULT_MY_GARAGE_CARS)
  const normalizedMyCars = useMemo(() => normalizeGarageCars(myCars), [myCars])
  const [selectedCarId, setSelectedCarId] = useLocalStorage<string>(
    'chabiseo-selected-car-id',
    DEFAULT_SELECTED_CAR_ID,
  )
  const [userProfile, setUserProfile] = useLocalStorage<UserProfile>(
    'chabiseo-user-profile',
    DEFAULT_USER_PROFILE,
  )
  const [pendingDeleteCarId, setPendingDeleteCarId] = useState<string | null>(null)
  const [isDeletingGarageCar, setIsDeletingGarageCar] = useState(false)
  const [garageListRevision, setGarageListRevision] = useState(0)
  const [deletedGarageCarIds, setDeletedGarageCarIds] = useState<string[]>(() => readDeletedGarageCarIds())

  const migratedExpenses = useMemo(
    () => migrateVehicleScopedItems(expenses, DEFAULT_SELECTED_CAR_ID),
    [expenses],
  )
  const migratedNotes = useMemo(
    () => migrateVehicleScopedItems(notes, DEFAULT_SELECTED_CAR_ID),
    [notes],
  )
  const migratedSchedules = useMemo(
    () => migrateVehicleScopedItems(schedules, DEFAULT_SELECTED_CAR_ID),
    [schedules],
  )
  const migratedChargingRecords = useMemo(
    () => migrateVehicleScopedItems(chargingRecords, DEFAULT_SELECTED_CAR_ID),
    [chargingRecords],
  )
  const migratedBatteryHistory = useMemo(
    () => migrateVehicleScopedItems(batteryHistory, DEFAULT_SELECTED_CAR_ID),
    [batteryHistory],
  )

  const { selectedGarageCar, vehicleExpenses, vehicleNotes, vehicleSchedules, vehicleChargingRecords, vehicleBatteryHistory } = useActiveVehicleData(
    selectedCarId,
    normalizedMyCars,
    migratedExpenses,
    migratedNotes,
    migratedSchedules,
    migratedChargingRecords,
    migratedBatteryHistory,
  )

  const handleAddGarageCar = (input: GarageCarRegistrationInput) => {
    const newCar = createGarageCarFromInput(input)
    setMyCars((prev) => [...prev, newCar])
    setSchedules((prev) => [
      ...migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID),
      ...createDefaultSchedulesForVehicle(newCar.id, newCar.fuelType ?? 'ice'),
    ])
    setSelectedCarId(newCar.id)
  }

  const handleUpdateGarageCar = (carId: string, input: GarageCarRegistrationInput) => {
    setMyCars((prev) => updateGarageCarFromInput(prev, carId, input))
  }

  const handleGarageDispatchUpdate = (carId: string, update: Pick<Car, 'emergencyServiceLimit' | 'emergencyServiceUsed'>) => {
    setMyCars((prev) =>
      prev.map((item) => {
        if (item.id !== carId) return item
        return patchGarageDispatchFromCarUpdate(item, update)
      }),
    )
  }

  const handleSelectGarageCar = (carId: string) => {
    if (hasGarageCar(normalizedMyCars, carId)) {
      setSelectedCarId(carId)
    }
  }

  const handleDeleteGarageCar = (carId: string) => {
    console.debug('[garage-delete] open-modal', { carId })

    if (carId === selectedCarId) {
      window.alert(
        '현재 선택된 메인 차량은 삭제할 수 없습니다. 다른 차량을 먼저 홈에서 선택해 주세요.',
      )
      return
    }

    if (!hasGarageCar(normalizedMyCars, carId)) {
      console.warn('[garage-delete] open-modal:blocked-not-found', { carId })
      return
    }

    setPendingDeleteCarId(carId)
  }

  const handleCancelDeleteGarageCar = () => {
    if (isDeletingGarageCar) return
    setPendingDeleteCarId(null)
  }

  const handleConfirmDeleteGarageCar = async () => {
    if (!pendingDeleteCarId || isDeletingGarageCar) return

    const carId = pendingDeleteCarId
    setIsDeletingGarageCar(true)

    console.debug('[garage-delete] confirm', {
      carId,
      beforeCount: myCars.length,
    })

    const result = await deleteGarageCarData(carId, {
      myCars,
      expenses,
      notes,
      schedules,
      chargingRecords,
      batteryHistory,
    })

    setIsDeletingGarageCar(false)

    if (!result.success) {
      console.error('[garage-delete] confirm:failed', { carId })
      return
    }

    setMyCars(result.snapshot.myCars)
    setExpenses(result.snapshot.expenses)
    setNotes(result.snapshot.notes)
    setSchedules(result.snapshot.schedules)
    setChargingRecords(result.snapshot.chargingRecords)
    setBatteryHistory(result.snapshot.batteryHistory)
    setDeletedGarageCarIds(result.deletedCarIds)
    setPendingDeleteCarId(null)
    setGarageListRevision((revision) => revision + 1)

    console.debug('[garage-delete] confirm:applied', {
      carId,
      afterCount: result.snapshot.myCars.length,
      garageListRevision: garageListRevision + 1,
    })
  }

  const handleGarageMileageUpdate = (mileage: number) => {
    setMyCars((prev) => updateGarageCarMileage(prev, selectedCarId, mileage))
  }

  const handleNavigate = (tab: TabId, options?: NavigateOptions) => {
    if (options?.aiMode) setAiMode(options.aiMode)
    setActiveTab(tab)
  }

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab)
  }

  const handleNavigateMaintenanceRecords = () => {
    setActiveTab('alerts')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSaveExpenses = (nextExpenses: ExpenseRecord[], savedRecord?: ExpenseRecord) => {
    setExpenses(nextExpenses)

    if (!savedRecord || !selectedGarageCar) return

    const vehicleId = selectedGarageCar.id

    setSchedules((prev) => {
      const migrated = migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID)
      const vehicleSchedules = getVehicleSchedules(migrated, vehicleId)
      const syncedVehicleSchedules = syncScheduleFromExpense(
        vehicleSchedules,
        savedRecord,
        vehicleId,
      )
      return mergeVehicleSchedules(migrated, vehicleId, syncedVehicleSchedules)
    })

    setNotes((prev) => {
      const migrated = migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID)
      return syncMaintenanceNoteFromExpense(migrated, savedRecord, vehicleId)
    })
  }

  const handleDeleteExpense = (expenseId: string) => {
    setNotes((prev) =>
      removeMaintenanceSyncForExpense(migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID), expenseId),
    )
  }

  const handleSaveChargingRecord = (record: ChargingRecord) => {
    if (!selectedGarageCar) return

    const isUpdate = vehicleChargingRecords.some((item) => item.id === record.id)
    const nextRecords = isUpdate
      ? vehicleChargingRecords.map((item) => (item.id === record.id ? record : item))
      : [record, ...vehicleChargingRecords]

    setChargingRecords((prev) =>
      mergeVehicleChargingRecords(
        migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID),
        selectedGarageCar.id,
        nextRecords,
      ),
    )
  }

  const handleDeleteChargingRecord = (recordId: string) => {
    if (!selectedGarageCar) return

    setChargingRecords((prev) =>
      mergeVehicleChargingRecords(
        migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID),
        selectedGarageCar.id,
        vehicleChargingRecords.filter((item) => item.id !== recordId),
      ),
    )
  }

  const handleSaveBatteryHistory = (entry: BatteryHistoryEntry) => {
    if (!selectedGarageCar) return

    const isUpdate = vehicleBatteryHistory.some((item) => item.id === entry.id)
    const nextEntries = isUpdate
      ? vehicleBatteryHistory.map((item) => (item.id === entry.id ? entry : item))
      : [entry, ...vehicleBatteryHistory]

    setBatteryHistory((prev) =>
      mergeVehicleBatteryHistory(
        migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID),
        selectedGarageCar.id,
        nextEntries,
      ),
    )
  }

  const handleDeleteBatteryHistory = (entryId: string) => {
    if (!selectedGarageCar) return

    setBatteryHistory((prev) =>
      mergeVehicleBatteryHistory(
        migrateVehicleScopedItems(prev, DEFAULT_SELECTED_CAR_ID),
        selectedGarageCar.id,
        vehicleBatteryHistory.filter((item) => item.id !== entryId),
      ),
    )
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomePage
            car={car}
            userProfile={userProfile}
            myCars={normalizedMyCars}
            selectedCarId={selectedCarId}
            onSelectCar={handleSelectGarageCar}
            onNavigate={handleNavigate}
            onUpdateCar={setCar}
            onUpdateGarageDispatch={handleGarageDispatchUpdate}
          />
        )
      case 'alerts':
        return (
          <MaintenanceAlertsPage
            selectedGarageCar={selectedGarageCar}
            vehicleSchedules={vehicleSchedules}
            vehicleNotes={vehicleNotes}
            vehicleExpenses={vehicleExpenses}
            vehicleChargingRecords={vehicleChargingRecords}
            vehicleBatteryHistory={vehicleBatteryHistory}
            allExpenses={migratedExpenses}
            onUpdateMileage={handleGarageMileageUpdate}
            onSaveExpenses={handleSaveExpenses}
            onSaveChargingRecord={handleSaveChargingRecord}
            onDeleteChargingRecord={handleDeleteChargingRecord}
            onSaveBatteryHistory={handleSaveBatteryHistory}
            onDeleteBatteryHistory={handleDeleteBatteryHistory}
          />
        )
      case 'ai':
        return (
          <AIPage
            car={car}
            selectedGarageCar={selectedGarageCar}
            initialMode={aiMode}
            onNavigateMy={() => setActiveTab('my')}
            onNavigateAlerts={handleNavigateMaintenanceRecords}
          />
        )
      case 'notes':
        return (
          <MaintenanceNotesPage
            selectedGarageCar={selectedGarageCar}
            vehicleExpenses={vehicleExpenses}
            allExpenses={migratedExpenses}
            onSaveExpenses={handleSaveExpenses}
            onDeleteExpense={handleDeleteExpense}
          />
        )
      case 'my':
        return (
          <MyPage
            key={garageListRevision}
            userProfile={userProfile}
            onUpdateProfile={setUserProfile}
            myCars={normalizedMyCars}
            selectedCarId={selectedCarId}
            deletedGarageCarIds={deletedGarageCarIds}
            garageListRevision={garageListRevision}
            onAddCar={handleAddGarageCar}
            onUpdateCar={handleUpdateGarageCar}
            onSelectCar={handleSelectGarageCar}
            onDeleteCar={handleDeleteGarageCar}
          />
        )
      default:
        return (
          <HomePage
            car={car}
            userProfile={userProfile}
            myCars={normalizedMyCars}
            selectedCarId={selectedCarId}
            onSelectCar={handleSelectGarageCar}
            onNavigate={handleNavigate}
            onUpdateCar={setCar}
            onUpdateGarageDispatch={handleGarageDispatchUpdate}
          />
        )
    }
  }

  return (
    <Layout activeTab={activeTab} onTabChange={handleTabChange}>
      {renderPage()}
      <GarageCarDeleteConfirmModal
        open={pendingDeleteCarId !== null}
        isSubmitting={isDeletingGarageCar}
        onConfirm={handleConfirmDeleteGarageCar}
        onCancel={handleCancelDeleteGarageCar}
      />
    </Layout>
  )
}
