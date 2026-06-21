import type { Car, DangerLevel } from '../types'
import { WARNING_LIGHTS } from './warningLights'

export interface ModelFaultHint {
  keywords: string[]
  yearFrom?: number
  yearTo?: number
  lightId: string
  likelyFault: string
  causes: string[]
  modelNote: string
  action: string
  estimatedCost: string
  canDrive: boolean
  danger: DangerLevel
}

export const MODEL_FAULT_HINTS: ModelFaultHint[] = [
  {
    keywords: ['아반떼', 'avante'],
    lightId: 'check',
    yearFrom: 2016,
    yearTo: 2023,
    likelyFault: 'GDI 엔진 흡기 카본 또는 EVAP 시스템 이상',
    causes: ['흡기 밸브 탄화', 'EVAP 누설', '산소센서(O2) 노후', '로우 연료압'],
    modelNote: '2016~2020년형 아반떼 1.6 GDI는 흡기 카본으로 Check Engine이 자주 켜져요.',
    action: 'OBD 진단기로 DTC 코드 확인 후, 흡기 클리닝 또는 관련 부품 점검',
    estimatedCost: '10~35만 원',
    canDrive: true,
    danger: 'medium',
  },
  {
    keywords: ['아반떼', 'avante'],
    lightId: 'oil',
    likelyFault: '엔진오일량 부족 또는 오일 압력 센서 이상',
    causes: ['오일 누유', '오일량 부족', '오일펌프/센서 고장', 'GDI 엔진 오일 소모'],
    modelNote: '아반떼 GDI 엔진은 오일 소모가 있는 편이라 2주마다 게이지 확인을 권장해요.',
    action: '즉시 정차 후 오일량 확인. 부족하면 보충, 충분해도 등이 켜져 있으면 견인',
    estimatedCost: '5~25만 원',
    canDrive: false,
    danger: 'critical',
  },
  {
    keywords: ['쏘렌토', 'sorento'],
    lightId: 'battery',
    likelyFault: 'AGM 배터리 수명 또는 ISG(스타트스톱) 시스템 이상',
    causes: ['배터리 3~4년 노후', 'ISG 모터/센서', '발전기(알ternator) 충전 불량'],
    modelNote: '쏘렌토 ISG 적용 차량은 AGM 배터리 교체 시 반드시 AGM 규격을 사용해야 해요.',
    action: '전기 사용 최소화 후 정비소에서 배터리·충전계통 점검',
    estimatedCost: '15~35만 원',
    canDrive: true,
    danger: 'medium',
  },
  {
    keywords: ['쏘렌토', 'sorento'],
    lightId: 'check',
    likelyFault: 'DPF(디젤) 또는 터보/흡기 시스템 이상',
    causes: ['DPF 막힘(디젤)', '터보 센서', 'EGR 밸브', '촉매 효율 저하'],
    modelNote: '디젤 쏘렌토는 장거리 주행 부족 시 DPF 경고가 흔해요.',
    action: '고속도로 20분 이상 주행 시도 후에도 유지되면 DPF 재생/점검',
    estimatedCost: '20~80만 원',
    canDrive: true,
    danger: 'high',
  },
  {
    keywords: ['스포티지', 'sportage'],
    lightId: 'check',
    yearFrom: 2016,
    likelyFault: 'DCT 변속기 또는 엔진 센서 이상',
    causes: ['DCT 클러치/기어', '미션 오일', '크랭크센서', '촉매'],
    modelNote: '스포티지 DCT 모델은 출발 떨림과 함께 경고등이 켜지는 경우가 많아요.',
    action: '변속 끊김·떨림 동반 시 무리한 주행 금지, DCT 점검',
    estimatedCost: '15~60만 원',
    canDrive: true,
    danger: 'medium',
  },
  {
    keywords: ['쏘나타', 'sonata'],
    lightId: 'coolant',
    likelyFault: '냉각수 누수 또는 워터펌프/서모스탯 고장',
    causes: ['워터펌프', '라디에이터', '호스 노후', '서모스탯'],
    modelNote: '쏘나타는 8~10만 km 전후 워터펌프 교환 사례가 많아요.',
    action: '엔진 과열 전 즉시 정차, 냉각수 확인·보충 후 누수 점검',
    estimatedCost: '10~40만 원',
    canDrive: false,
    danger: 'high',
  },
  {
    keywords: ['그랜저', 'grandeur'],
    lightId: 'check',
    likelyFault: 'Lambda 센서 또는 점화/연료 시스템',
    causes: ['산소센서', '점화코일', '연료펌프', '촉매'],
    modelNote: '그랜저는 점화코일·플러그 동시 교환을 권장하는 연식이 많아요.',
    action: '출력 저하·연비 악화 동반 시 점화계통 점검',
    estimatedCost: '15~45만 원',
    canDrive: true,
    danger: 'medium',
  },
  {
    keywords: ['모닝', 'morning', '레이', 'ray'],
    lightId: 'battery',
    likelyFault: '배터리 수명 만료(경차는 짧은 편)',
    causes: ['배터리 2~3년', '단거리 반복 주행', '방전'],
    modelNote: '경차는 배터리 용량이 작아 단거리 위주 운전 시 2~3년에 교체가 흔해요.',
    action: '시동 불량 전 배터리 교환 또는 충전',
    estimatedCost: '8~15만 원',
    canDrive: true,
    danger: 'medium',
  },
]

export function getDefaultHint(lightId: string): Omit<ModelFaultHint, 'keywords' | 'yearFrom' | 'yearTo'> {
  const light = WARNING_LIGHTS.find((w) => w.id === lightId)
  return {
    lightId,
    likelyFault: light?.meaning ?? '경고등 원인 확인 필요',
    causes: ['센서 이상', '소모품 교환 시기', '일시적 오류'],
    modelNote: '차종·연식별 특이 패턴은 정비소 OBD 진단으로 확인하는 것이 가장 정확해요.',
    action: light?.action ?? '가까운 정비소 점검',
    estimatedCost: '점검 후 확인',
    canDrive: light?.danger !== 'critical',
    danger: light?.danger ?? 'medium',
  }
}

export function findModelHint(car: Car, lightId: string): ModelFaultHint {
  const search = `${car.vehicleType} ${car.model}`.toLowerCase()
  const age = new Date().getFullYear() - car.year

  const matched = MODEL_FAULT_HINTS.filter((h) => {
    if (h.lightId !== lightId) return false
    if (!h.keywords.some((k) => search.includes(k.toLowerCase()))) return false
    if (h.yearFrom && car.year < h.yearFrom) return false
    if (h.yearTo && car.year > h.yearTo) return false
    return true
  })

  if (matched.length > 0) return matched[0]

  const defaults = getDefaultHint(lightId)
  return {
    keywords: [],
    ...defaults,
    modelNote:
      age >= 10
        ? `${car.year}년식(${age}년) 차량은 노후 부품으로 ${defaults.modelNote}`
        : defaults.modelNote,
  }
}
