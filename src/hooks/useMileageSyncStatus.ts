import { useCallback, useEffect, useState } from 'react'
import {
  isObdConnected,
  MILEAGE_SYNC_SIMULATION_MS,
  readLastMileageSyncAt,
  shouldForceMileageSyncFailure,
  writeLastMileageSyncAt,
  type MileageSyncStatus,
} from '../utils/mileageSync'

export function useMileageSyncStatus(vehicleId: string | undefined) {
  const [status, setStatus] = useState<MileageSyncStatus>('connecting')
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(() =>
    readLastMileageSyncAt(vehicleId),
  )

  const runSync = useCallback(() => {
    if (!vehicleId) {
      setStatus('disconnected')
      return
    }

    setStatus('connecting')

    const timer = window.setTimeout(() => {
      if (!isObdConnected()) {
        setStatus('disconnected')
        return
      }

      if (shouldForceMileageSyncFailure()) {
        setStatus('failed')
        return
      }

      const now = Date.now()
      setStatus('success')
      setLastUpdatedAt(now)
      writeLastMileageSyncAt(vehicleId, now)
    }, MILEAGE_SYNC_SIMULATION_MS)

    return () => window.clearTimeout(timer)
  }, [vehicleId])

  useEffect(() => {
    setLastUpdatedAt(readLastMileageSyncAt(vehicleId))
    const cleanup = runSync()
    return cleanup
  }, [vehicleId, runSync])

  const markManualUpdated = useCallback(() => {
    if (!vehicleId) return

    const now = Date.now()
    setStatus('success')
    setLastUpdatedAt(now)
    writeLastMileageSyncAt(vehicleId, now)
  }, [vehicleId])

  return {
    status,
    lastUpdatedAt,
    markManualUpdated,
    retrySync: runSync,
  }
}
