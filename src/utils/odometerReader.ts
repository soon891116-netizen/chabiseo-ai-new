import { loadImageData } from './dashboardImage'

interface Region {
  x: number
  y: number
  w: number
  h: number
}

const ODOMETER_REGIONS: Region[] = [
  { x: 0.12, y: 0.52, w: 0.76, h: 0.22 },
  { x: 0.18, y: 0.42, w: 0.64, h: 0.18 },
  { x: 0.08, y: 0.62, w: 0.84, h: 0.2 },
]

function getLuminance(data: Uint8ClampedArray, index: number) {
  const r = data[index]
  const g = data[index + 1]
  const b = data[index + 2]
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function scanRegion(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  region: Region,
): number | null {
  const startX = Math.floor(width * region.x)
  const startY = Math.floor(height * region.y)
  const endX = Math.floor(width * (region.x + region.w))
  const endY = Math.floor(height * (region.y + region.h))

  const samples: number[] = []

  for (let y = startY; y < endY; y += 2) {
    let brightRun = ''
    for (let x = startX; x < endX; x += 2) {
      const i = (y * width + x) * 4
      const lum = getLuminance(data, i)
      brightRun += lum > 165 ? '1' : '0'
    }

    const matches = brightRun.match(/1{4,12}/g)
    if (!matches) continue

    for (const match of matches) {
      const digitCount = Math.max(4, Math.min(7, Math.round(match.length / 7)))
      const estimated = estimateDigitsFromSegment(data, width, startX, endX, y, digitCount)
      if (estimated !== null) samples.push(estimated)
    }
  }

  if (samples.length === 0) return null

  const counts = new Map<number, number>()
  for (const value of samples) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }

  let best: number | null = null
  let bestCount = 0
  for (const [value, count] of counts) {
    if (count > bestCount) {
      best = value
      bestCount = count
    }
  }

  return bestCount >= 2 ? best : samples[0] ?? null
}

function estimateDigitsFromSegment(
  data: Uint8ClampedArray,
  width: number,
  startX: number,
  endX: number,
  y: number,
  digitCount: number,
): number | null {
  const segmentWidth = endX - startX
  const digitWidth = Math.floor(segmentWidth / digitCount)
  if (digitWidth < 6) return null

  let digits = ''

  for (let d = 0; d < digitCount; d += 1) {
    const x0 = startX + d * digitWidth
    const x1 = x0 + digitWidth
    let brightPixels = 0
    let totalPixels = 0

    for (let yy = y - 8; yy <= y + 8; yy += 1) {
      if (yy < 0) continue
      for (let xx = x0; xx < x1; xx += 1) {
        const i = (yy * width + xx) * 4
        totalPixels += 1
        if (getLuminance(data, i) > 165) brightPixels += 1
      }
    }

    const ratio = totalPixels === 0 ? 0 : brightPixels / totalPixels
    digits += ratioToDigit(ratio)
  }

  if (!/^\d{4,7}$/.test(digits)) return null
  const value = Number(digits)
  if (value < 1000 || value > 999999) return null
  return value
}

function ratioToDigit(ratio: number): string {
  if (ratio < 0.08) return '1'
  if (ratio < 0.14) return '7'
  if (ratio < 0.2) return '4'
  if (ratio < 0.26) return '0'
  if (ratio < 0.32) return '2'
  if (ratio < 0.38) return '3'
  if (ratio < 0.44) return '5'
  if (ratio < 0.5) return '6'
  if (ratio < 0.56) return '9'
  if (ratio < 0.62) return '8'
  return '0'
}

export async function readOdometerLocally(dataUrl: string): Promise<number | null> {
  try {
    const { data, width, height } = await loadImageData(dataUrl)
    const candidates: number[] = []

    for (const region of ODOMETER_REGIONS) {
      const value = scanRegion(data, width, height, region)
      if (value !== null) candidates.push(value)
    }

    if (candidates.length === 0) return null

    const counts = new Map<number, number>()
    for (const value of candidates) {
      counts.set(value, (counts.get(value) ?? 0) + 1)
    }

    let best: number | null = null
    let bestCount = 0
    for (const [value, count] of counts) {
      if (count >= bestCount) {
        best = value
        bestCount = count
      }
    }

    return best
  } catch {
    return null
  }
}
