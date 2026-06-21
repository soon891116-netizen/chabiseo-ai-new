import type { Car, DangerLevel } from '../types'
import { WARNING_LIGHTS, DANGER_LABELS } from '../data/warningLights'
import { formatMileageCompact } from './formatNumber'
import { DEFAULT_INSPECTION_COSTS } from '../data/warningLightVisuals'
import { findModelHint } from '../data/warningDiagnosis'

export interface WarningDiagnosis {
  lightId: string
  lightName: string
  icon: string
  danger: DangerLevel
  dangerLabel: string
  likelyFault: string
  causes: string[]
  modelNote: string
  action: string
  estimatedCost: string
  inspectionCost: string
  repairCost: string
  canDrive: boolean
  situation: string
}

export interface DiagnosisReport {
  carLabel: string
  mileage: number
  diagnoses: WarningDiagnosis[]
  overallUrgency: DangerLevel
  summary: string
  totalInspectionCost: string
  totalRepairCost: string
}

const DANGER_ORDER: Record<DangerLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export function diagnoseWarningLights(car: Car, lightIds: string[]): DiagnosisReport {
  const unique = [...new Set(lightIds)]
  const diagnoses: WarningDiagnosis[] = unique.map((lightId) => {
    const light = WARNING_LIGHTS.find((w) => w.id === lightId)
    const hint = findModelHint(car, lightId)
    const costs = DEFAULT_INSPECTION_COSTS[lightId]
    const situation = buildSituation(car, light, hint.likelyFault, hint.danger)
    return {
      lightId,
      lightName: light?.name ?? hint.likelyFault,
      icon: light?.icon ?? '⚠️',
      danger: hint.danger,
      dangerLabel: DANGER_LABELS[hint.danger].label,
      likelyFault: hint.likelyFault,
      causes: hint.causes,
      modelNote: hint.modelNote,
      action: hint.action,
      estimatedCost: hint.estimatedCost,
      inspectionCost: costs?.inspection ?? '3~8만 원',
      repairCost: costs?.repair ?? hint.estimatedCost,
      canDrive: hint.canDrive,
      situation,
    }
  })

  diagnoses.sort((a, b) => DANGER_ORDER[a.danger] - DANGER_ORDER[b.danger])

  const overallUrgency =
    diagnoses.find((d) => d.danger === 'critical')?.danger ??
    diagnoses.find((d) => d.danger === 'high')?.danger ??
    diagnoses[0]?.danger ??
    'low'

  const carLabel = `${car.vehicleType} · ${car.model} (${car.year}년식)`
  const summary = buildSummary(car, diagnoses, overallUrgency)
  const { inspection, repair } = summarizeCosts(diagnoses)

  return {
    carLabel,
    mileage: car.mileage,
    diagnoses,
    overallUrgency,
    summary,
    totalInspectionCost: inspection,
    totalRepairCost: repair,
  }
}

function buildSituation(
  car: Car,
  light: (typeof WARNING_LIGHTS)[0] | undefined,
  likelyFault: string,
  danger: DangerLevel
): string {
  const age = new Date().getFullYear() - car.year
  const base = light?.meaning ?? likelyFault
  if (danger === 'critical') {
    return `현재 ${car.model}(${car.year}년식)에서 위험 신호가 감지됐어요. ${base} 즉시 조치가 필요합니다.`
  }
  if (age >= 8) {
    return `${age}년된 ${car.model}에서 흔히 나타나는 패턴이에요. ${base}`
  }
  return `${car.vehicleType} ${car.model} 기준: ${base}`
}

function summarizeCosts(diagnoses: WarningDiagnosis[]): { inspection: string; repair: string } {
  if (diagnoses.length === 0) return { inspection: '-', repair: '-' }
  if (diagnoses.length === 1) {
    return {
      inspection: diagnoses[0].inspectionCost,
      repair: diagnoses[0].repairCost,
    }
  }
  return {
    inspection: `항목별 ${diagnoses.map((d) => d.inspectionCost).join(' + ')} (점검 합산)`,
    repair: diagnoses.map((d) => `${d.lightName}: ${d.repairCost}`).join(' · '),
  }
}

function buildSummary(
  car: Car,
  diagnoses: WarningDiagnosis[],
  urgency: DangerLevel
): string {
  if (diagnoses.length === 0) return '경고등을 선택해 주세요.'

  const names = diagnoses.map((d) => d.lightName).join(', ')
  const age = new Date().getFullYear() - car.year

  if (urgency === 'critical') {
    return `${car.model} ${car.year}년식에서 ${names} 점등. 즉시 정차·점검이 필요해요.`
  }
  if (urgency === 'high') {
    return `${age}년식 ${car.model} 기준 ${names} — 가능한 빨리 정비소 진단을 권장해요.`
  }
  return `${car.model} (${formatMileageCompact(car.mileage)} 기준) ${names} — 아래 원인과 조치를 참고하세요.`
}

export const LIGHT_OPTIONS = WARNING_LIGHTS.map((w) => ({
  id: w.id,
  name: w.name,
  icon: w.icon,
  danger: w.danger,
}))
