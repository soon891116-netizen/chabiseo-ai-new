export interface TripRecord {
  id: string
  date: string
  startTime: string
  endTime: string
  distanceMeters: number
  durationMinutes: number
  avgSpeedKmh: number
  isShortTrip: boolean
  isCityDrive: boolean
  isHighwayDrive: boolean
}

export interface DrivingStats {
  date: string
  todayMeters: number
  totalMeters: number
  isTracking: boolean
  trips: TripRecord[]
}

export interface DrivingHabitProfile {
  totalTrips: number
  avgDailyKm: number
  avgTripKm: number
  weeklyKm: number
  shortTripRatio: number
  cityDriveRatio: number
  highwayRatio: number
  labels: string[]
}

export interface HabitAlert {
  id: string
  kind: 'failure' | 'inspection'
  urgency: 'high' | 'medium' | 'low'
  title: string
  reason: string
  recommendation: string
}
