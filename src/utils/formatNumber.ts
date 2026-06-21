const LOCALE = 'ko-KR'

export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return Math.round(value).toLocaleString(LOCALE)
}

export function formatMileage(km: number): string {
  return `${formatNumber(km)} km`
}

export function formatMileageCompact(km: number): string {
  return `${formatNumber(km)}km`
}

export function formatCurrency(amount: number): string {
  return `${formatNumber(amount)}원`
}

export function parseFormattedNumber(value: string): number {
  const parsed = Number(value.replace(/[^\d]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export function coerceMileage(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(0, Math.round(value))
  }
  return Math.max(0, parseFormattedNumber(String(value ?? '')))
}

export function formatMileageInput(value: number | string | unknown): string {
  return formatNumber(coerceMileage(value))
}
