import type { Car } from '../types'
import { loadImageData } from './dashboardImage'

export interface LocalVisionResult {
  lightIds: string[]
  confidence: 'high' | 'medium' | 'low'
  note: string
  redSpots: number
  amberSpots: number
}

type LightColor = 'red' | 'amber' | 'orange'

interface Spot {
  x: number
  y: number
  color: LightColor
  size: number
}


function classifyPixel(r: number, g: number, b: number, brightness: number): LightColor | null {
  if (brightness < 70) return null

  if (r > 140 && r > g * 1.25 && r > b * 1.25 && g < 130) {
    if (g > 70 && g < 160) return 'orange'
    return 'red'
  }

  if (r > 130 && g > 90 && b < 110 && r + g > b * 2.2) {
    return 'amber'
  }

  if (r > 180 && g > 140 && b < 80) {
    return 'amber'
  }

  return null
}

function findSpots(data: Uint8ClampedArray, width: number, height: number): Spot[] {
  const step = 3
  const grid = new Map<string, Spot>()

  const xStart = Math.floor(width * 0.08)
  const xEnd = Math.floor(width * 0.92)
  const yStart = Math.floor(height * 0.12)
  const yEnd = Math.floor(height * 0.88)

  for (let y = yStart; y < yEnd; y += step) {
    for (let x = xStart; x < xEnd; x += step) {
      const i = (y * width + x) * 4
      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]
      const brightness = (r + g + b) / 3
      const color = classifyPixel(r, g, b, brightness)
      if (!color) continue

      const cellX = Math.floor(x / 24)
      const cellY = Math.floor(y / 24)
      const key = `${cellX},${cellY},${color}`

      const existing = grid.get(key)
      if (existing) {
        existing.size += 1
      } else {
        grid.set(key, { x, y, color, size: 1 })
      }
    }
  }

  return [...grid.values()].filter((s) => s.size >= 2)
}

function scoreLightsForSpots(spots: Spot[], car: Car): Map<string, number> {
  const scores = new Map<string, number>()
  const redSpots = spots.filter((s) => s.color === 'red' || s.color === 'orange')
  const amberSpots = spots.filter((s) => s.color === 'amber')

  const addScore = (id: string, score: number) => {
    scores.set(id, (scores.get(id) ?? 0) + score)
  }

  if (redSpots.length >= 1) {
    addScore('oil', 4)
    addScore('brake', 3)
    if (redSpots.length === 1) addScore('oil', 2)
    if (redSpots.length >= 2) {
      addScore('coolant', 2)
      addScore('engine', 2)
    }
  }

  if (amberSpots.length >= 1) {
    addScore('check', 5)
    addScore('tire', 2)
    addScore('battery', 2)
    if (amberSpots.length === 1) addScore('check', 3)
    if (amberSpots.length >= 2) {
      addScore('abs', 2)
      addScore('fuel', 1)
    }
  }

  const age = new Date().getFullYear() - car.year
  const model = car.model.toLowerCase()

  if (age >= 6) addScore('battery', 2)
  if (model.includes('아반떼') || model.includes('avante')) addScore('check', 3)
  if (model.includes('쏘렌토') || model.includes('sorento')) {
    addScore('check', 2)
    if (redSpots.length > 0) addScore('coolant', 2)
  }
  if (model.includes('스포티지') || model.includes('sportage')) addScore('check', 2)
  if (car.mileage >= 80000 && amberSpots.length > 0) addScore('check', 2)

  return scores
}

export async function analyzeLocalDashboard(
  imageDataUrl: string,
  car: Car
): Promise<LocalVisionResult> {
  try {
    const { data, width, height } = await loadImageData(imageDataUrl)
    const spots = findSpots(data, width, height)

    if (spots.length === 0) {
      return {
        lightIds: [],
        confidence: 'low',
        note: '사진에서 켜진 경고등 색상을 찾지 못했어요. 밝기·초점을 확인하거나 아래에서 직접 선택해 주세요.',
        redSpots: 0,
        amberSpots: 0,
      }
    }

    const redSpots = spots.filter((s) => s.color === 'red' || s.color === 'orange').length
    const amberSpots = spots.filter((s) => s.color === 'amber').length
    const scores = scoreLightsForSpots(spots, car)

    const ranked = [...scores.entries()]
      .sort((a, b) => b[1] - a[1])
      .filter(([, score]) => score >= 3)

    let lightIds: string[] = []

    if (ranked.length === 0) {
      if (redSpots > 0) lightIds = ['oil']
      else if (amberSpots > 0) lightIds = ['check']
    } else {
      const topScore = ranked[0][1]
      lightIds = ranked.filter(([, s]) => s >= topScore * 0.6).map(([id]) => id)
      lightIds = lightIds.slice(0, Math.max(redSpots + amberSpots, 1))
    }

    lightIds = [...new Set(lightIds)]

    const confidence: LocalVisionResult['confidence'] =
      spots.length >= 2 && lightIds.length >= 1 ? 'medium' : lightIds.length ? 'low' : 'low'

    const colorDesc =
      redSpots > 0 && amberSpots > 0
        ? `빨간색 ${redSpots}개·노란색 ${amberSpots}개`
        : redSpots > 0
          ? `빨간색 ${redSpots}개`
          : `노란/주황색 ${amberSpots}개`

    return {
      lightIds,
      confidence: lightIds.length > 0 ? confidence : 'low',
      note:
        lightIds.length > 0
          ? `사진에서 ${colorDesc} 경고등을 감지했어요. (${lightIds.length}개 후보 선택 — 틀리면 수정하세요)`
          : '경고등 색상은 보이지만 종류 특정이 어려워요. 아래 그림에서 선택해 주세요.',
      redSpots,
      amberSpots,
    }
  } catch {
    return {
      lightIds: [],
      confidence: 'low',
      note: '사진 처리 중 오류가 났어요. 아래에서 경고등을 직접 선택해 주세요.',
      redSpots: 0,
      amberSpots: 0,
    }
  }
}

export const LIGHT_ID_LABELS: Record<string, string> = {
  engine: '엔진',
  oil: '엔진오일',
  battery: '배터리',
  brake: '브레이크',
  tire: '타이어',
  coolant: '냉각수',
  abs: 'ABS',
  airbag: '에어백',
  check: 'Check Engine',
  fuel: '연료',
}
