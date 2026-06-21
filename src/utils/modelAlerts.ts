import { findModelBenchmark } from '../data/modelBenchmarks'
import type { Car } from '../types'

export type ModelAlertKind = 'check' | 'failure'
export type ModelAlertStatus = 'overdue' | 'soon' | 'upcoming'

export interface ModelAlert {
  id: string
  kind: ModelAlertKind
  status: ModelAlertStatus
  km: number
  title: string
  description: string
  kmDiff: number
}

const SOON_KM = 5000
const UPCOMING_KM = 10000

export function getEffectiveKm(car: Car, gpsTotalKm: number): number {
  return Math.round(car.mileage + gpsTotalKm)
}

export function getModelComparisonAlerts(car: Car, gpsTotalKm: number): {
  benchmarkLabel: string
  effectiveKm: number
  avgAnnualKm: number
  checks: ModelAlert[]
  failures: ModelAlert[]
} {
  const benchmark = findModelBenchmark(car)
  const effectiveKm = getEffectiveKm(car, gpsTotalKm)

  const toAlerts = (items: typeof benchmark.checks, kind: ModelAlertKind): ModelAlert[] => {
    return items
      .map((item) => {
        const kmDiff = effectiveKm - item.km
        let status: ModelAlertStatus
        if (kmDiff >= 0) status = 'overdue'
        else if (kmDiff >= -SOON_KM) status = 'soon'
        else if (kmDiff >= -UPCOMING_KM) status = 'upcoming'
        else return null

        return {
          id: `${kind}-${item.km}-${item.title}`,
          kind,
          status,
          km: item.km,
          title: item.title,
          description: item.description,
          kmDiff,
        }
      })
      .filter((a): a is ModelAlert => a !== null)
      .sort((a, b) => {
        const order = { overdue: 0, soon: 1, upcoming: 2 }
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status]
        return Math.abs(a.kmDiff) - Math.abs(b.kmDiff)
      })
  }

  return {
    benchmarkLabel: benchmark.label,
    effectiveKm,
    avgAnnualKm: benchmark.avgAnnualKm,
    checks: toAlerts(benchmark.checks, 'check'),
    failures: toAlerts(benchmark.failures, 'failure'),
  }
}

export const STATUS_LABELS: Record<ModelAlertStatus, string> = {
  overdue: '점검 필요',
  soon: '곧 점검',
  upcoming: '예정',
}
