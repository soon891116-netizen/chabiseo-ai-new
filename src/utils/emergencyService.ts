import type { Car } from '../types'
import { DEFAULT_EMERGENCY_SERVICE_LIMIT } from '../types'

export function getEmergencyServiceLimit(car: Pick<Car, 'emergencyServiceLimit'>) {
  return car.emergencyServiceLimit ?? DEFAULT_EMERGENCY_SERVICE_LIMIT
}

export function getEmergencyServiceUsed(car: Pick<Car, 'emergencyServiceUsed'>) {
  return car.emergencyServiceUsed ?? 0
}

export function getEmergencyServiceRemaining(car: Pick<Car, 'emergencyServiceLimit' | 'emergencyServiceUsed'>) {
  const limit = getEmergencyServiceLimit(car)
  const used = getEmergencyServiceUsed(car)
  return Math.max(0, limit - used)
}

export function formatEmergencyServiceSummary(car: Pick<Car, 'emergencyServiceLimit' | 'emergencyServiceUsed'>) {
  const limit = getEmergencyServiceLimit(car)
  const used = getEmergencyServiceUsed(car)
  const remaining = getEmergencyServiceRemaining(car)
  return {
    limit,
    used,
    remaining,
    label: `${limit}회 중 ${used}회 사용 · 잔여 ${remaining}회`,
  }
}
