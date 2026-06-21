export type MileageSyncStatus = 'connecting' | 'success' | 'failed' | 'disconnected'

export const OBD_CONNECTED_STORAGE_KEY = 'chabiseo-obd-connected'
export const MILEAGE_SYNC_FORCE_FAIL_KEY = 'chabiseo-mileage-sync-force-failed'

const lastSyncPrefix = 'chabiseo-mileage-last-sync:'

export function isObdConnected(): boolean {
  try {
    return localStorage.getItem(OBD_CONNECTED_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

export function shouldForceMileageSyncFailure(): boolean {
  try {
    return localStorage.getItem(MILEAGE_SYNC_FORCE_FAIL_KEY) === 'true'
  } catch {
    return false
  }
}

export function readLastMileageSyncAt(vehicleId: string | undefined): number | null {
  if (!vehicleId) return null

  try {
    const raw = localStorage.getItem(`${lastSyncPrefix}${vehicleId}`)
    if (!raw) return null
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function writeLastMileageSyncAt(vehicleId: string, timestamp: number): void {
  try {
    localStorage.setItem(`${lastSyncPrefix}${vehicleId}`, String(timestamp))
  } catch {
    // Ignore storage errors.
  }
}

export function getMileageSyncIndicatorLabel(status: MileageSyncStatus): string {
  switch (status) {
    case 'connecting':
      return '연결 확인 중'
    case 'success':
      return '방금 업데이트됨'
    case 'failed':
      return '데이터 업데이트 필요'
    case 'disconnected':
      return 'OBD 미연결'
  }
}

export function getMileageSyncHint(status: MileageSyncStatus): string {
  switch (status) {
    case 'connecting':
      return 'OBD 연결 상태를 확인하고 있어요. 잠시만 기다려 주세요.'
    case 'success':
      return '주행거리가 반영됐어요. 정확한 정비 일정을 위해 가끔 확인해 주세요.'
    case 'failed':
      return '자동 업데이트에 실패했어요. 옆의 수동 수정으로 직접 입력해 주시면 바로 반영돼요.'
    case 'disconnected':
      return '블루투스(OBD)가 연결되지 않았어요. 수동 수정으로 입력해 주시면 정비 일정을 정확히 맞춰 드릴게요.'
  }
}

export function needsMileageManualFallback(status: MileageSyncStatus): boolean {
  return status === 'failed' || status === 'disconnected'
}

export const MILEAGE_SYNC_SIMULATION_MS = 1300
