import { useCallback, useEffect, useRef, useState } from 'react'
import { copyTextToClipboard } from '../utils/copyToClipboard'

const COPY_FEEDBACK_MS = 1800
const LONG_PRESS_MS = 500

export function useCopyPhoneNumber() {
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const copyPhone = useCallback(async (phone: string) => {
    const normalized = phone.trim()
    if (!normalized) return false

    const copied = await copyTextToClipboard(normalized)
    if (!copied) return false

    setCopiedPhone(normalized)
    if (timerRef.current) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setCopiedPhone(null)
      timerRef.current = null
    }, COPY_FEEDBACK_MS)

    return true
  }, [])

  const getLongPressHandlers = useCallback(
    (phone: string) => {
      let pressTimer: number | null = null

      const clearPressTimer = () => {
        if (pressTimer !== null) {
          window.clearTimeout(pressTimer)
          pressTimer = null
        }
      }

      const startPress = () => {
        clearPressTimer()
        pressTimer = window.setTimeout(() => {
          void copyPhone(phone)
          pressTimer = null
        }, LONG_PRESS_MS)
      }

      return {
        onTouchStart: startPress,
        onTouchEnd: clearPressTimer,
        onTouchMove: clearPressTimer,
        onTouchCancel: clearPressTimer,
        onMouseDown: startPress,
        onMouseUp: clearPressTimer,
        onMouseLeave: clearPressTimer,
      }
    },
    [copyPhone],
  )

  return {
    copiedPhone,
    copyPhone,
    getLongPressHandlers,
    isCopied: (phone: string) => copiedPhone === phone.trim(),
  }
}
