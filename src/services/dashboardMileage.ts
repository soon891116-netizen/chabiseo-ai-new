import { preprocessDashboardImage } from '../utils/dashboardImage'
import { readOdometerLocally } from '../utils/odometerReader'

export type MileageConfidence = 'high' | 'medium' | 'low'

export interface MileageExtractionResult {
  mileage: number | null
  confidence: MileageConfidence
  note: string
  source: 'api' | 'local' | 'none'
}

async function extractWithOpenAI(imageDataUrl: string): Promise<MileageExtractionResult | null> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) return null

  try {
    const processed = await preprocessDashboardImage(imageDataUrl)

    const model = (import.meta.env.VITE_OPENAI_MODEL as string) || 'gpt-4o'
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You read Korean car dashboard odometer photos.
Find the total trip/odometer mileage in km (주행거리, 총 주행, km).
Ignore trip meter (트립), speed, RPM, fuel.
Respond ONLY valid JSON:
{"mileage":54200,"confidence":"high","note":"한국어 1문장"}`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: '이 계기판 사진에서 총 주행거리(km) 숫자만 읽어주세요.',
              },
              {
                type: 'image_url',
                image_url: { url: processed, detail: 'high' },
              },
            ],
          },
        ],
        max_tokens: 200,
        temperature: 0.1,
      }),
    })

    if (!response.ok) return null

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content ?? ''
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    const parsed = JSON.parse(jsonMatch[0]) as {
      mileage?: number | string
      confidence?: MileageConfidence
      note?: string
    }

    const mileage =
      typeof parsed.mileage === 'string'
        ? Number(parsed.mileage.replace(/[^\d]/g, ''))
        : Number(parsed.mileage)

    if (!Number.isFinite(mileage) || mileage < 100 || mileage > 999999) return null

    return {
      mileage: Math.round(mileage),
      confidence:
        parsed.confidence === 'high' || parsed.confidence === 'low'
          ? parsed.confidence
          : 'medium',
      note: parsed.note ?? '계기판에서 주행거리를 읽었어요.',
      source: 'api',
    }
  } catch {
    return null
  }
}

export async function extractDashboardMileage(
  imageDataUrl: string,
): Promise<MileageExtractionResult> {
  const apiResult = await extractWithOpenAI(imageDataUrl)
  if (apiResult?.mileage) return apiResult

  const localMileage = await readOdometerLocally(imageDataUrl)
  if (localMileage) {
    return {
      mileage: localMileage,
      confidence: 'medium',
      note: '사진에서 주행거리를 추정했어요. 숫자가 맞는지 확인해 주세요.',
      source: 'local',
    }
  }

  return {
    mileage: null,
    confidence: 'low',
    note: '주행거리를 자동으로 읽지 못했어요. 아래에서 직접 입력해 주세요.',
    source: 'none',
  }
}
