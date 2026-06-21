import type { Car, MyGarageCar } from '../types'
import { DEFAULT_EMERGENCY_SERVICE_LIMIT } from '../types'
import { getInsurancePhone } from '../data/insuranceCompanies'

export function getGarageDispatchTotal(car: Pick<MyGarageCar, 'freeDispatchTotal'>) {
  return car.freeDispatchTotal ?? DEFAULT_EMERGENCY_SERVICE_LIMIT
}

export function getGarageDispatchRemaining(
  car: Pick<MyGarageCar, 'freeDispatchTotal' | 'freeDispatchRemaining'>,
) {
  const total = getGarageDispatchTotal(car)
  const remaining = car.freeDispatchRemaining ?? total
  return Math.max(0, Math.min(total, remaining))
}

export function getGarageDispatchUsed(
  car: Pick<MyGarageCar, 'freeDispatchTotal' | 'freeDispatchRemaining'>,
) {
  const total = getGarageDispatchTotal(car)
  const remaining = getGarageDispatchRemaining(car)
  return total - remaining
}

export function garageCarToInsuranceCar(garage: MyGarageCar): Car {
  const total = getGarageDispatchTotal(garage)
  const remaining = getGarageDispatchRemaining(garage)
  const used = total - remaining
  const company = garage.insuranceCompany?.trim()

  return {
    id: garage.id,
    vehicleType: 'SUV',
    model: garage.model,
    year: garage.carYear ?? 2020,
    mileage: garage.currentMileage,
    registeredAt: new Date().toISOString(),
    insuranceCompany: company || undefined,
    insuranceCompanyPhone: company ? getInsurancePhone(company) ?? undefined : undefined,
    insurancePolicyNumber: garage.insurancePolicyNumber?.trim() || undefined,
    emergencyServiceLimit: total,
    emergencyServiceUsed: used,
  }
}

export function patchGarageDispatchFromCarUpdate(
  garage: MyGarageCar,
  update: Pick<Car, 'emergencyServiceLimit' | 'emergencyServiceUsed'>,
): MyGarageCar {
  const total = update.emergencyServiceLimit ?? getGarageDispatchTotal(garage)
  const used = update.emergencyServiceUsed ?? getGarageDispatchUsed(garage)
  const remaining = Math.max(0, Math.min(total, total - used))

  return {
    ...garage,
    freeDispatchTotal: total,
    freeDispatchRemaining: remaining,
  }
}
