import type { Car, MaintenanceNote } from '../types'
import type { DrivingHabitProfile, HabitAlert, TripRecord } from '../types/driving'
import { formatMileageCompact } from './formatNumber'
import { getLastNoteByType, normalizeNote } from './maintenance'

const SHORT_TRIP_METERS = 5000
const CITY_SPEED_KMH = 35
const HIGHWAY_SPEED_KMH = 65
const MAX_TRIPS = 80
const ANALYSIS_DAYS = 30

export function normalizeTrips(trips: TripRecord[] | undefined): TripRecord[] {
  return trips ?? []
}

export function buildTripRecord(
  startTime: string,
  endTime: string,
  distanceMeters: number,
  speedSamples: number[]
): TripRecord {
  const durationMs = new Date(endTime).getTime() - new Date(startTime).getTime()
  const durationMinutes = Math.max(1, Math.round(durationMs / 60000))
  const avgSpeedKmh =
    speedSamples.length > 0
      ? speedSamples.reduce((a, b) => a + b, 0) / speedSamples.length
      : distanceMeters > 0
        ? (distanceMeters / 1000 / (durationMs / 3600000))
        : 0

  return {
    id: crypto.randomUUID(),
    date: startTime.slice(0, 10),
    startTime,
    endTime,
    distanceMeters,
    durationMinutes,
    avgSpeedKmh: Math.round(avgSpeedKmh),
    isShortTrip: distanceMeters < SHORT_TRIP_METERS,
    isCityDrive: avgSpeedKmh > 0 && avgSpeedKmh < CITY_SPEED_KMH && distanceMeters >= 2000,
    isHighwayDrive: avgSpeedKmh >= HIGHWAY_SPEED_KMH && distanceMeters >= 10000,
  }
}

export function trimTrips(trips: TripRecord[]): TripRecord[] {
  return trips.slice(-MAX_TRIPS)
}

export function getRecentTrips(trips: TripRecord[], days = ANALYSIS_DAYS): TripRecord[] {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)
  const cutoffStr = cutoff.toISOString().slice(0, 10)
  return trips.filter((t) => t.date >= cutoffStr)
}

export function analyzeDrivingHabits(trips: TripRecord[]): DrivingHabitProfile | null {
  const recent = getRecentTrips(trips)
  if (recent.length < 2) return null

  const totalMeters = recent.reduce((s, t) => s + t.distanceMeters, 0)
  const days = new Set(recent.map((t) => t.date)).size
  const shortTrips = recent.filter((t) => t.isShortTrip).length
  const cityTrips = recent.filter((t) => t.isCityDrive).length
  const highwayTrips = recent.filter((t) => t.isHighwayDrive).length

  const avgDailyKm = totalMeters / 1000 / Math.max(days, 1)
  const avgTripKm = totalMeters / 1000 / recent.length
  const weeklyKm = (totalMeters / 1000 / Math.max(days, 1)) * 7

  const labels: string[] = []
  const shortTripRatio = shortTrips / recent.length
  const cityDriveRatio = cityTrips / recent.length
  const highwayRatio = highwayTrips / recent.length

  if (shortTripRatio >= 0.5) labels.push('단거리 위주')
  if (avgDailyKm >= 40) labels.push('장거리·다출 운전')
  else if (avgDailyKm <= 15) labels.push('소량·단출 운전')
  if (cityDriveRatio >= 0.4) labels.push('도심·정체 주행')
  if (highwayRatio >= 0.3) labels.push('고속도로 이용 많음')
  if (labels.length === 0) labels.push('일반 혼합 주행')

  return {
    totalTrips: recent.length,
    avgDailyKm: Math.round(avgDailyKm * 10) / 10,
    avgTripKm: Math.round(avgTripKm * 10) / 10,
    weeklyKm: Math.round(weeklyKm),
    shortTripRatio: Math.round(shortTripRatio * 100) / 100,
    cityDriveRatio: Math.round(cityDriveRatio * 100) / 100,
    highwayRatio: Math.round(highwayRatio * 100) / 100,
    labels,
  }
}

function kmSinceLastService(notes: MaintenanceNote[], type: MaintenanceNote['type'], currentKm: number): number | null {
  const last = getLastNoteByType(notes.map(normalizeNote), type)
  if (!last) return null
  return currentKm - last.mileageKm
}

export function getHabitBasedAlerts(
  profile: DrivingHabitProfile | null,
  car: Car | null,
  gpsTotalKm: number,
  notes: MaintenanceNote[]
): HabitAlert[] {
  if (!profile) return []

  const alerts: HabitAlert[] = []
  const normalizedNotes = notes.map(normalizeNote)
  const currentKm = car ? car.mileage + gpsTotalKm : 0

  if (profile.shortTripRatio >= 0.5) {
    alerts.push({
      id: 'habit-battery',
      kind: 'failure',
      urgency: profile.shortTripRatio >= 0.7 ? 'high' : 'medium',
      title: '배터리 방전·충전 불량 주의',
      reason: `최근 운행의 ${Math.round(profile.shortTripRatio * 100)}%가 5km 미만 단거리예요. 배터리가 충분히 충전되지 않을 수 있어요.`,
      recommendation: '주 1회 이상 20분 이상 운행하거나, 배터리 전압 점검을 받아 보세요.',
    })
    alerts.push({
      id: 'habit-oil-short',
      kind: 'inspection',
      urgency: 'medium',
      title: '엔진오일 점검 권장',
      reason: '단거리 반복 주행은 엔진에 수분·카본 축적을 빠르게 만들 수 있어요.',
      recommendation: '일반 주기보다 2,000~3,000km 앞당겨 교환·점검을 검토하세요.',
    })
  }

  if (profile.cityDriveRatio >= 0.4) {
    alerts.push({
      id: 'habit-brake',
      kind: 'failure',
      urgency: profile.cityDriveRatio >= 0.6 ? 'high' : 'medium',
      title: '브레이크 패드 조기 마모 가능',
      reason: '도심·저속 정체 주행 비율이 높아 브레이크 사용이 잦을 수 있어요.',
      recommendation: '브레이크 패드 두께와 디스크 상태 점검을 추천해요.',
    })
    alerts.push({
      id: 'habit-brake-inspect',
      kind: 'inspection',
      urgency: 'medium',
      title: '브레이크·서스펜션 점검',
      reason: '잦은 정지·출발은 브레이크와 하체 부싱에 부담을 줘요.',
      recommendation: '정비 노트에 브레이크 점검 기록이 없다면 이번 달 내 점검을 권장해요.',
    })
  }

  if (profile.weeklyKm >= 250) {
    alerts.push({
      id: 'habit-high-mileage',
      kind: 'inspection',
      urgency: 'medium',
      title: '소모품 교환 주기 단축 검토',
      reason: `주간 약 ${profile.weeklyKm}km 주행으로 일반보다 빠른 마모가 예상돼요.`,
      recommendation: '엔진오일, 타이어, 에어필터 교환 km를 15~20% 앞당겨 관리하세요.',
    })
  }

  if (profile.highwayRatio >= 0.3) {
    alerts.push({
      id: 'habit-tire',
      kind: 'failure',
      urgency: 'medium',
      title: '타이어 편마모·공기압 주의',
      reason: '고속 주행 비율이 높아 타이어 마모와 발열이 빨라질 수 있어요.',
      recommendation: '타이어 공기압·편마모를 2주에 한 번 확인하세요.',
    })
  }

  if (profile.avgDailyKm <= 12 && profile.totalTrips >= 5) {
    alerts.push({
      id: 'habit-time-based',
      kind: 'inspection',
      urgency: 'low',
      title: '시간 기준 정비 확인',
      reason: '주행거리는 적지만 운행 횟수가 많아 시간 경과에 따른 정비가 필요할 수 있어요.',
      recommendation: '6개월마다 엔진오일·배터리 상태를 날짜 기준으로 점검하세요.',
    })
  }

  if (car) {
    const oilSince = kmSinceLastService(normalizedNotes, 'engineOil', currentKm)
    if (oilSince !== null && oilSince >= 8000 * (profile.weeklyKm >= 250 ? 0.85 : profile.shortTripRatio >= 0.5 ? 0.9 : 1)) {
      alerts.push({
        id: 'habit-oil-due',
        kind: 'inspection',
        urgency: oilSince >= 10000 ? 'high' : 'medium',
        title: '엔진오일 교환 시기 임박',
        reason: `마지막 교환 후 약 ${formatMileageCompact(Math.round(oilSince))} 주행했어요. 운전 습관상 더 빨리 교환이 필요할 수 있어요.`,
        recommendation: '정비 노트 기록과 함께 이번 주 내 교환·점검을 권장해요.',
      })
    } else if (oilSince === null && currentKm > 5000) {
      alerts.push({
        id: 'habit-oil-first',
        kind: 'inspection',
        urgency: 'medium',
        title: '엔진오일 교환 기록 없음',
        reason: '정비 노트에 엔진오일 기록이 없어요. 현재 주행 습관 기준으로 점검이 필요할 수 있어요.',
        recommendation: '최근 km와 운전 패턴을 정비소에 알려주고 교환 시기를 확인하세요.',
      })
    }

    const brakeSince = kmSinceLastService(normalizedNotes, 'brake', currentKm)
    if (profile.cityDriveRatio >= 0.4 && (brakeSince === null || brakeSince >= 30000)) {
      alerts.push({
        id: 'habit-brake-due',
        kind: 'inspection',
        urgency: brakeSince === null ? 'medium' : 'low',
        title: '브레이크 점검 받기',
        reason: '도심 주행 습관 + 브레이크 점검 기록 부족으로 마모 점검이 필요해요.',
        recommendation: '정비 노트에 브레이크 점검 결과를 남겨 두세요.',
      })
    }
  }

  const seen = new Set<string>()
  return alerts.filter((a) => {
    if (seen.has(a.id)) return false
    seen.add(a.id)
    return true
  }).sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 }
    if (order[a.urgency] !== order[b.urgency]) return order[a.urgency] - order[b.urgency]
    return a.kind === 'failure' ? -1 : 1
  })
}

export const URGENCY_LABELS = {
  high: '높음',
  medium: '보통',
  low: '낮음',
} as const
