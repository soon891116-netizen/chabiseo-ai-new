export const BATTERY_EMERGENCY_TOTAL = 6
export const BATTERY_EMERGENCY_DEFAULT_REMAINING = 3

const INSURANCE_SMS_KEYWORDS = ['삼성화재', '긴급출동', '출동 완료', '접수']

const REMAINING_COUNT_PATTERNS = [
  /잔여\s*(\d+)\s*회/,
  /남은\s*횟수\s*(\d+)\s*회/,
  /(\d+)\s*회\s*가능/,
]

export function isInsuranceSmsLike(text: string): boolean {
  const normalized = text.trim()
  if (!normalized) return false
  return INSURANCE_SMS_KEYWORDS.some((keyword) => normalized.includes(keyword))
}

export function parseRemainingCountFromSms(text: string): number | null {
  const normalized = text.trim()
  if (!normalized) return null

  for (const pattern of REMAINING_COUNT_PATTERNS) {
    const match = normalized.match(pattern)
    if (match?.[1]) {
      const count = Number(match[1])
      if (!Number.isNaN(count) && count >= 0) return count
    }
  }

  return null
}
