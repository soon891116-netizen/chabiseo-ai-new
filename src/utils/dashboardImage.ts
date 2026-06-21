const MAX_WIDTH = 1200
const JPEG_QUALITY = 0.92

export async function preprocessDashboardImage(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, MAX_WIDTH / img.width)
      const w = Math.round(img.width * scale)
      const h = Math.round(img.height * scale)

      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('canvas'))
        return
      }

      ctx.drawImage(img, 0, 0, w, h)
      const imageData = ctx.getImageData(0, 0, w, h)
      enhanceContrast(imageData)
      ctx.putImageData(imageData, 0, 0)

      resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY))
    }
    img.onerror = () => reject(new Error('load'))
    img.src = dataUrl
  })
}

function enhanceContrast(imageData: ImageData): void {
  const { data } = imageData
  const factor = 1.35
  const offset = 10

  for (let i = 0; i < data.length; i += 4) {
    data[i] = clamp((data[i] - 128) * factor + 128 + offset)
    data[i + 1] = clamp((data[i + 1] - 128) * factor + 128 + offset)
    data[i + 2] = clamp((data[i + 2] - 128) * factor + 128 + offset)
  }
}

function clamp(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)))
}

export async function loadImageData(dataUrl: string): Promise<{
  data: Uint8ClampedArray
  width: number
  height: number
}> {
  const processed = await preprocessDashboardImage(dataUrl)
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('canvas'))
        return
      }
      ctx.drawImage(img, 0, 0)
      const imageData = ctx.getImageData(0, 0, img.width, img.height)
      resolve({ data: imageData.data, width: img.width, height: img.height })
    }
    img.onerror = () => reject(new Error('load'))
    img.src = processed
  })
}
