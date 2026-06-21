import type { Car } from '../types'
import { preprocessDashboardImage } from '../utils/dashboardImage'
import { analyzeLocalDashboard } from '../utils/localDashboardVision'

const LIGHT_IDS = [
  'engine',
  'oil',
  'battery',
  'brake',
  'tire',
  'coolant',
  'abs',
  'airbag',
  'check',
  'fuel',
] as const

export interface VisionAnalysisResult {
  lightIds: string[]
  confidence: 'high' | 'medium' | 'low'
  note: string
  usedApi: boolean
  source: 'api' | 'local' | 'merged' | 'manual'
}

const LIGHT_GUIDE = `
경고등 식별 가이드 (켜진/점등된 것만):
- engine: 빨간/주황 엔진 실루엣
- oil: 빨간 오일통(알람) 모양
- battery: 빨간/주황 배터리 (+/-) 기호
- brake: 빨간 원 안 느낌표 (!) — 주차브레이크 또는 브레이크 이상
- tire: 노란/U자 타이어 단면 (TPMS)
- coolant: 빨간/주황 온도계 모양
- abs: 노란 ABS 글자 원
- airbag: 빨간 사람+에어백
- check: 노란/주황 Check Engine (엔진) — 가장 흔함
- fuel: 노란 주유기 펌프
주의: 꺼진(회색/어두운) 아이콘은 제외. 계기판 중앙~하단 경고등 영역만 분석.
`.trim()

async function analyzeWithOpenAI(
  imageDataUrl: string,
  car: Car
): Promise<VisionAnalysisResult | null> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY as string | undefined
  if (!apiKey) return null

  try {
    const processed = await preprocessDashboardImage(imageDataUrl)
    const base64 = processed.split(',')[1]
    if (!base64) return null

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
            content: `You are an expert Korean automotive dashboard warning light analyzer.
Vehicle: ${car.vehicleType} ${car.model} ${car.year}년식, ${car.mileage.toLocaleString()}km.
${car.year}년 ${car.model} 계기판 레이아웃을 고려하세요.

${LIGHT_GUIDE}

Respond ONLY valid JSON, no markdown:
{"lightIds":["check"],"confidence":"high","note":"한국어 1~2문장"}`,
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `이 ${car.model} (${car.year}년식) 계기판 사진에서 현재 켜져 있는(점등된) 경고등만 식별하세요. 확실하지 않으면 confidence를 낮게 설정하세요.`,
              },
              {
                type: 'image_url',
                image_url: {
                  url: processed,
                  detail: 'high',
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.1,
      }),
    })

    if (!response.ok) {
      console.warn('OpenAI vision failed', response.status)
      return null
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content ?? ''
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null

    const parsed = JSON.parse(jsonMatch[0]) as {
      lightIds?: string[]
      confidence?: string
      note?: string
    }

    const lightIds = (parsed.lightIds ?? []).filter((id) =>
      LIGHT_IDS.includes(id as (typeof LIGHT_IDS)[number])
    )

    if (lightIds.length === 0) return null

    return {
      lightIds,
      confidence:
        parsed.confidence === 'high' || parsed.confidence === 'low'
          ? parsed.confidence
          : 'medium',
      note: parsed.note ?? 'AI가 사진에서 경고등을 인식했어요.',
      usedApi: true,
      source: 'api',
    }
  } catch (e) {
    console.warn('OpenAI vision error', e)
    return null
  }
}

function mergeResults(
  local: VisionAnalysisResult,
  api: VisionAnalysisResult | null
): VisionAnalysisResult {
  if (!api) return { ...local, source: 'local' }

  if (api.confidence === 'high') {
    return { ...api, source: 'api' }
  }

  const intersection = api.lightIds.filter((id) => local.lightIds.includes(id))
  if (intersection.length > 0) {
    return {
      lightIds: intersection,
      confidence: 'high',
      note: `AI와 사진 색상 분석이 일치했어요: ${intersection.join(', ')}`,
      usedApi: true,
      source: 'merged',
    }
  }

  const union = [...new Set([...api.lightIds, ...local.lightIds])]
  return {
    lightIds: union.slice(0, 3),
    confidence: 'medium',
    note: `${api.note} (사진 분석과 교차 확인 — 아래에서 수정 가능)`,
    usedApi: true,
    source: 'merged',
  }
}

/** 사진 분석: 로컬 색상 AI + (선택) OpenAI Vision 병합 */
export async function analyzeDashboardImage(
  imageDataUrl: string,
  car: Car
): Promise<VisionAnalysisResult> {
  const [localRaw, apiResult] = await Promise.all([
    analyzeLocalDashboard(imageDataUrl, car),
    analyzeWithOpenAI(imageDataUrl, car),
  ])

  const local: VisionAnalysisResult = {
    lightIds: localRaw.lightIds,
    confidence: localRaw.confidence,
    note: localRaw.note,
    usedApi: false,
    source: 'local',
  }

  return mergeResults(local, apiResult)
}

export async function analyzeDashboardPhoto(
  imageDataUrl: string,
  car: Car
): Promise<VisionAnalysisResult | null> {
  const result = await analyzeDashboardImage(imageDataUrl, car)
  return result.lightIds.length > 0 ? result : null
}

export async function analyzeWithFallback(
  imageDataUrl: string,
  car: Car,
  selectedLightIds: string[]
): Promise<VisionAnalysisResult> {
  const combined = await analyzeDashboardImage(imageDataUrl, car)

  if (combined.lightIds.length > 0) {
    return {
      ...combined,
      lightIds: selectedLightIds.length > 0 ? selectedLightIds : combined.lightIds,
      note:
        selectedLightIds.length > 0
          ? `${combined.note} (선택하신 경고등 기준으로 진단)`
          : combined.note,
      source: selectedLightIds.length > 0 ? 'manual' : combined.source,
    }
  }

  return {
    lightIds: selectedLightIds,
    confidence: selectedLightIds.length > 0 ? 'medium' : 'low',
    note: '선택하신 경고등과 차량 정보로 진단했어요.',
    usedApi: false,
    source: 'manual',
  }
}
