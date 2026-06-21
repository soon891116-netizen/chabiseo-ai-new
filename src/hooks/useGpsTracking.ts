import { useEffect, useRef, useState } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { getDistanceKm } from '../utils/maintenance'
import {
  analyzeDrivingHabits,
  buildTripRecord,
  normalizeTrips,
  trimTrips,
} from '../utils/drivingHabits'
import type { DrivingStats } from '../types/driving'

const STORAGE_KEY = 'chabiseo-driving'
const MIN_STEP_METERS = 8
const MAX_STEP_METERS = 400
const MIN_TRIP_METERS = 300

function todayKey(): string {
  return new Date().toISOString().slice(0, 10)
}

const DEFAULT_STATS: DrivingStats = {
  date: todayKey(),
  todayMeters: 0,
  totalMeters: 0,
  isTracking: false,
  trips: [],
}

function normalizeStats(raw: DrivingStats): DrivingStats {
  return {
    ...DEFAULT_STATS,
    ...raw,
    trips: normalizeTrips(raw.trips),
  }
}

export function useGpsTracking() {
  const [statsRaw, setStatsRaw] = useLocalStorage<DrivingStats>(STORAGE_KEY, DEFAULT_STATS)
  const stats = normalizeStats(statsRaw)
  const setStats = (next: DrivingStats | ((prev: DrivingStats) => DrivingStats)) => {
    setStatsRaw((prev) => {
      const base = normalizeStats(prev)
      return typeof next === 'function' ? next(base) : next
    })
  }

  const [gpsError, setGpsError] = useState<string | null>(null)
  const lastPosRef = useRef<GeolocationCoordinates | null>(null)
  const tripStartRef = useRef<string | null>(null)
  const tripMetersRef = useRef(0)
  const speedSamplesRef = useRef<number[]>([])

  const finalizeTrip = () => {
    const start = tripStartRef.current
    if (!start || tripMetersRef.current < MIN_TRIP_METERS) {
      tripStartRef.current = null
      tripMetersRef.current = 0
      speedSamplesRef.current = []
      return
    }

    const trip = buildTripRecord(
      start,
      new Date().toISOString(),
      tripMetersRef.current,
      speedSamplesRef.current
    )

    setStats((s) => ({
      ...s,
      trips: trimTrips([...s.trips, trip]),
    }))

    tripStartRef.current = null
    tripMetersRef.current = 0
    speedSamplesRef.current = []
  }

  useEffect(() => {
    const today = todayKey()
    if (stats.date !== today) {
      setStats((prev) => ({
        ...prev,
        date: today,
        todayMeters: 0,
      }))
    }
  }, [stats.date, setStats])

  useEffect(() => {
    if (!stats.isTracking) {
      lastPosRef.current = null
      return
    }

    if (!navigator.geolocation) {
      setGpsError('이 기기에서는 GPS를 사용할 수 없어요.')
      setStats((prev) => ({ ...prev, isTracking: false }))
      return
    }

    setGpsError(null)

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setGpsError(null)
        const { latitude, longitude, speed } = position.coords
        const prev = lastPosRef.current

        if (!tripStartRef.current) {
          tripStartRef.current = new Date().toISOString()
        }

        if (speed !== null && speed >= 0) {
          speedSamplesRef.current.push(speed * 3.6)
        }

        if (prev) {
          const stepKm = getDistanceKm(prev.latitude, prev.longitude, latitude, longitude)
          const stepM = stepKm * 1000

          if (stepM >= MIN_STEP_METERS && stepM <= MAX_STEP_METERS) {
            tripMetersRef.current += stepM
            setStats((s) => {
              const today = todayKey()
              const todayMeters = s.date === today ? s.todayMeters + stepM : stepM
              return {
                ...s,
                date: today,
                todayMeters,
                totalMeters: s.totalMeters + stepM,
              }
            })
          }
        }

        lastPosRef.current = position.coords
      },
      (err) => {
        const messages: Record<number, string> = {
          1: '위치 권한을 허용해 주세요.',
          2: 'GPS 신호를 찾을 수 없어요.',
          3: 'GPS 응답 시간이 초과됐어요.',
        }
        setGpsError(messages[err.code] ?? 'GPS 오류가 발생했어요.')
        finalizeTrip()
        setStats((prev) => ({ ...prev, isTracking: false }))
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 }
    )

    return () => {
      navigator.geolocation.clearWatch(watchId)
      if (tripStartRef.current && tripMetersRef.current >= MIN_TRIP_METERS) {
        finalizeTrip()
      }
    }
  }, [stats.isTracking, setStats])

  const setTracking = (enabled: boolean) => {
    if (enabled) {
      lastPosRef.current = null
      tripStartRef.current = null
      tripMetersRef.current = 0
      speedSamplesRef.current = []
    } else {
      finalizeTrip()
    }
    setStats((prev) => ({ ...prev, isTracking: enabled }))
  }

  const toggleTracking = () => setTracking(!stats.isTracking)
  const habitProfile = analyzeDrivingHabits(stats.trips)

  return {
    todayKm: stats.todayMeters / 1000,
    totalKm: stats.totalMeters / 1000,
    isTracking: stats.isTracking,
    gpsError,
    trips: stats.trips,
    habitProfile,
    setTracking,
    toggleTracking,
  }
}
