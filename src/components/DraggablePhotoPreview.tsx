import { useCallback, useEffect, useRef, useState } from 'react'
import type { PhotoPan } from '../types'

const DEFAULT_PAN: PhotoPan = { x: 0.5, y: 0.5 }

interface CoverLayout {
  scaledW: number
  scaledH: number
  minX: number
  minY: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function panToOffset(pan: PhotoPan, layout: CoverLayout) {
  const rangeX = -layout.minX
  const rangeY = -layout.minY

  return {
    x: layout.minX + pan.x * rangeX,
    y: layout.minY + pan.y * rangeY,
  }
}

function offsetToPan(offsetX: number, offsetY: number, layout: CoverLayout): PhotoPan {
  const rangeX = -layout.minX
  const rangeY = -layout.minY

  return {
    x: rangeX === 0 ? 0.5 : (offsetX - layout.minX) / rangeX,
    y: rangeY === 0 ? 0.5 : (offsetY - layout.minY) / rangeY,
  }
}

interface DraggablePhotoPreviewProps {
  src: string
  alt: string
  pan?: PhotoPan
  onPanChange?: (pan: PhotoPan) => void
  readonly?: boolean
  hint?: string
}

export default function DraggablePhotoPreview({
  src,
  alt,
  pan = DEFAULT_PAN,
  onPanChange,
  readonly = false,
  hint = '사진을 드래그해서 보이는 위치를 맞춰주세요',
}: DraggablePhotoPreviewProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const layoutRef = useRef<CoverLayout | null>(null)
  const offsetRef = useRef({ x: 0, y: 0 })
  const panRef = useRef(pan)
  const onPanChangeRef = useRef(onPanChange)
  const draggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0, offsetX: 0, offsetY: 0 })

  const [layout, setLayout] = useState<CoverLayout | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)

  panRef.current = pan
  onPanChangeRef.current = onPanChange
  layoutRef.current = layout
  offsetRef.current = offset

  const applyOffset = useCallback((next: { x: number; y: number }) => {
    offsetRef.current = next
    setOffset(next)
  }, [])

  const updateLayout = useCallback((img: HTMLImageElement, panValue: PhotoPan = panRef.current) => {
    const viewport = viewportRef.current
    if (!viewport) return

    const viewW = viewport.clientWidth
    const viewH = viewport.clientHeight
    if (viewW === 0 || viewH === 0 || img.naturalWidth === 0) return

    const scale = Math.max(viewW / img.naturalWidth, viewH / img.naturalHeight)
    const scaledW = img.naturalWidth * scale
    const scaledH = img.naturalHeight * scale
    const nextLayout: CoverLayout = {
      scaledW,
      scaledH,
      minX: Math.min(0, viewW - scaledW),
      minY: Math.min(0, viewH - scaledH),
    }

    layoutRef.current = nextLayout
    setLayout(nextLayout)
    applyOffset(panToOffset(panValue, nextLayout))
  }, [applyOffset])

  useEffect(() => {
    layoutRef.current = null
    setLayout(null)
  }, [src])

  useEffect(() => {
    if (!layout || draggingRef.current) return
    applyOffset(panToOffset(pan, layout))
  }, [layout, pan.x, pan.y, applyOffset])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const observer = new ResizeObserver(() => {
      const img = viewport.querySelector('img')
      if (img?.complete) updateLayout(img)
    })

    observer.observe(viewport)
    return () => observer.disconnect()
  }, [updateLayout])

  useEffect(() => {
    if (readonly) return

    const moveDrag = (clientX: number, clientY: number) => {
      const currentLayout = layoutRef.current
      if (!draggingRef.current || !currentLayout) return

      applyOffset({
        x: clamp(
          dragStartRef.current.offsetX + (clientX - dragStartRef.current.x),
          currentLayout.minX,
          0,
        ),
        y: clamp(
          dragStartRef.current.offsetY + (clientY - dragStartRef.current.y),
          currentLayout.minY,
          0,
        ),
      })
    }

    const finishDrag = () => {
      const currentLayout = layoutRef.current
      if (!draggingRef.current || !currentLayout) return

      draggingRef.current = false
      setDragging(false)
      onPanChangeRef.current?.(
        offsetToPan(offsetRef.current.x, offsetRef.current.y, currentLayout),
      )
    }

    const onMouseMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY)
    const onMouseUp = () => finishDrag()
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        e.preventDefault()
        moveDrag(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onTouchEnd = () => finishDrag()

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [readonly, applyOffset])

  const startDrag = (clientX: number, clientY: number) => {
    if (readonly || !layoutRef.current) return

    draggingRef.current = true
    setDragging(true)
    dragStartRef.current = {
      x: clientX,
      y: clientY,
      offsetX: offsetRef.current.x,
      offsetY: offsetRef.current.y,
    }
  }

  return (
    <div className="photo-pan-wrap">
      <div
        ref={viewportRef}
        className={`photo-pan-viewport ${dragging ? 'dragging' : ''} ${readonly ? 'readonly' : ''}`}
        onMouseDown={(e) => {
          e.preventDefault()
          startDrag(e.clientX, e.clientY)
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            startDrag(e.touches[0].clientX, e.touches[0].clientY)
          }
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          style={
            layout
              ? {
                  width: `${layout.scaledW}px`,
                  height: `${layout.scaledH}px`,
                  transform: `translate(${offset.x}px, ${offset.y}px)`,
                }
              : undefined
          }
          onLoad={(e) => updateLayout(e.currentTarget)}
        />
      </div>
      {!readonly && <p className="photo-pan-hint muted small">{hint}</p>}
    </div>
  )
}
