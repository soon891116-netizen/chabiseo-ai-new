export type MaintenanceType =
  | 'engineOil'
  | 'tire'
  | 'battery'
  | 'airFilter'
  | 'inspection'
  | 'brake'

export type MaintenanceAction = 'replace' | 'inspect'

export type InsuranceType = 'personal' | 'family'

export const INSURANCE_TYPE_LABELS: Record<InsuranceType, string> = {
  personal: '개인 한정',
  family: '가족 한정',
}

export const DEFAULT_EMERGENCY_SERVICE_LIMIT = 5

export interface PhotoPan {
  x: number
  y: number
}

export type FuelType = 'ice' | 'ev' | 'hybrid'

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  ice: '내연기관',
  ev: '전기차',
  hybrid: '하이브리드',
}

export interface MyGarageCar {
  id: string
  nickname: string
  brand: string
  model: string
  plateNumber: string
  currentMileage: number
  purchaseMileage?: number
  isUsedCar: boolean
  carYear?: number
  fuelType?: FuelType
  evBatteryLevel?: number
  evBatterySoh?: number
  evEstimatedRangeKm?: number
  insuranceCompany?: string
  insurancePolicyNumber?: string
  freeDispatchRemaining?: number
  freeDispatchTotal?: number
  isDeleted?: boolean
}

export interface UserProfile {
  displayName: string
  avatarInitial: string
  profilePhoto?: string
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: '쑤니',
  avatarInitial: '쑤',
}

export interface Car {
  id: string
  vehicleType: string
  model: string
  year: number
  mileage: number
  registeredAt: string
  dashboardPhoto?: string
  dashboardPhotoPan?: PhotoPan
  insuranceCompany?: string
  insuranceCompanyPhone?: string
  insuranceType?: InsuranceType
  insurancePolicyNumber?: string
  insuranceExpiryDate?: string
  emergencyServiceLimit?: number
  emergencyServiceUsed?: number
}

export type ExpenseCategory = 'fuel' | 'maintenance' | 'parking'

export interface ExpenseRecord {
  id: string
  vehicleId: string
  category: ExpenseCategory
  date: string
  amount: number
  mileageKm: number
  title: string
}

export interface MaintenanceSchedule {
  vehicleId: string
  type: MaintenanceType
  intervalKm: number
  intervalMonths: number
  lastServiceKm: number
  lastServiceDate: string
}

export interface MaintenanceNote {
  id: string
  vehicleId: string
  type: MaintenanceType
  action: MaintenanceAction
  date: string
  mileageKm: number
  cost: number
  shopName: string
  memo: string
}

export interface ChargingRecord {
  id: string
  vehicleId: string
  date: string
  amount: number
  energyKwh?: number
  mileageKm: number
  location?: string
  memo?: string
}

export interface BatteryHistoryEntry {
  id: string
  vehicleId: string
  date: string
  sohPercent: number
  mileageKm: number
  memo?: string
}

export interface InsurancePlan {
  id: string
  company: string
  name: string
  monthlyPremium: number
  accidentCoverage: string
  breakdownCoverage: string
  highlight: string
}

export type DangerLevel = 'low' | 'medium' | 'high' | 'critical'

export interface WarningLight {
  id: string
  icon: string
  name: string
  meaning: string
  action: string
  danger: DangerLevel
}

export type TabId =
  | 'home'
  | 'my'
  | 'alerts'
  | 'notes'
  | 'warnings'
  | 'ai'
  | 'insurance'
