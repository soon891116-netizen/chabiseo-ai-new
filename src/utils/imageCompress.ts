const MAX_WIDTH = 960
const JPEG_QUALITY = 0.82

interface PhotoPan {
  x: number
  y: number
}

interface CoverLayout {
  scaledW: number
  scaledH: number
  minX: number
  minY: number
}

function panToOffset(pan: PhotoPan, layout: CoverLayout) {
  const rangeX = -layout.minX
  const rangeY = -layout.minY

  return {
    x: layout.minX + pan.x * rangeX,
    y: layout.minY + pan.y * rangeY,
  }
}

function getCoverLayout(
  imgWidth: number,
  imgHeight: number,
  viewW: number,
  viewH: number,
): CoverLayout {
  const scale = Math.max(viewW / imgWidth, viewH / imgHeight)
  const scaledW = imgWidth * scale
  const scaledH = imgHeight * scale

  return {
    scaledW,
    scaledH,
    minX: Math.min(0, viewW - scaledW),
    minY: Math.min(0, viewH - scaledH),
  }
}

export async function cropVisiblePhotoArea(
  dataUrl: string,
  pan: PhotoPan,
  viewportWidth = 480,
  viewportHeight = 200,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const layout = getCoverLayout(img.width, img.height, viewportWidth, viewportHeight)
      const scale = layout.scaledW / img.width
      const offset = panToOffset(pan, layout)

      const sx = clamp(Math.round(-offset.x / scale), 0, img.width - 1)
      const sy = clamp(Math.round(-offset.y / scale), 0, img.height - 1)
      const sw = clamp(Math.round(viewportWidth / scale), 1, img.width - sx)
      const sh = clamp(Math.round(viewportHeight / scale), 1, img.height - sy)

      const canvas = document.createElement('canvas')
      canvas.width = sw
      canvas.height = sh
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('canvas'))
        return
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY))
    }
    img.onerror = () => reject(new Error('load'))
    img.src = dataUrl
  })
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export async function compressImageDataUrl(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, MAX_WIDTH / img.width)
      const width = Math.max(1, Math.round(img.width * scale))
      const height = Math.max(1, Math.round(img.height * scale))

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('canvas'))
        return
      }

      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY))
    }
    img.onerror = () => reject(new Error('load'))
    img.src = dataUrl
  })
}
