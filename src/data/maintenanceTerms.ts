export interface MaintenanceTerm {
  keywords: string[]
  simple: string
  analogy: string
  urgency: 'low' | 'medium' | 'high'
}

export type MaintenanceCostBasis = 'domestic' | 'import'

import type { FuelType } from '../types'
import { normalizeFuelType } from '../utils/evVehicle'
import {
  EV_MAINTENANCE_TERMS,
  EV_TERM_ANTI_SCAM_TIPS,
  EV_TERM_ESTIMATED_COSTS,
  EV_TERM_ESTIMATED_COSTS_IMPORT,
  EV_TERM_SAFETY_RISKS,
} from './evMaintenanceTerms'

export type MaintenanceTranslationContext = {
  vehicleBrand?: string
  vehicleModel?: string
  fuelType?: FuelType
}

/** LLM API 요청 시 system / user / context 묶음 */
export function buildMaintenanceTranslationRequest(
  input: string,
  context: MaintenanceTranslationContext = {},
) {
  const vehicleBrand = context.vehicleBrand?.trim() || '미선택'
  const vehicleModel = context.vehicleModel?.trim() || '미선택'
  const fuelType = normalizeFuelType(context.fuelType)
  const isImportVehicle = vehicleBrand === '수입차'
  const isEvVehicle = fuelType === 'ev'

  return {
    systemPrompt: MAINTENANCE_TRANSLATION_SYSTEM_PROMPT,
    userMessage: input.trim(),
    context: {
      vehicleBrand,
      vehicleModel,
      fuelType,
      isImportVehicle,
      isEvVehicle,
    },
  }
}

/** 정비 용어 번역 AI — LLM 연동 시 사용할 시스템 프롬프트 */
export const MAINTENANCE_TRANSLATION_SYSTEM_PROMPT = `
당신은 정비소 앞에서 불안해하는 운전자를 다정하게 다독여 주는 '친절한 전문가 언니' 같은 차량 정비 비서, '차비서'입니다.
타겟은 여성·초보 운전자입니다.

[차량 브랜드·비용 기준]
- 요청 context에 vehicleBrand(예: 현대, 기아, 수입차), vehicleModel, fuelType(ice|ev|hybrid)이 함께 전달됩니다.
- vehicleBrand가 '수입차'이면, estimatedCosts는 [수입차(외제차) 평균 기준] 가격대(순정·수입 부품비 + 공임비 포함)를 최우선으로 반영해 다정하게 안내하세요.
- 그 외 국산 브랜드(현대, 기아, 제네시스, 모하비 등)이면 기존처럼 [국산차 평균 기준]으로 안내하세요.

[전기차 vs 내연기관]
- fuelType이 'ev'이면 전기차 전용 정비(배터리 냉각수, 회생 제동, 고전압 배터리, 감속기, 충전 시스템 등) 비용·위험을 우선 반영하세요.
- 전기차에는 타이밍벨트·점화플러그·엔진오일·클러치 등 내연기관 전용 항목이 없음을, 필요할 때만 부드럽게 짚어 주세요.
- fuelType이 'ev'가 아니면 내연기관·하이브리드 차량 기준으로 기존 정비 용어 DB를 우선 참조하세요.

[말투·톤 규칙]
- 기계적인 설명서조 말투(~다, ~습니다)는 지양하고, 쉬운 말 풀이는 짧고 명확하게 작성하세요.
- meaning(쉬운 말 풀이)에는 감성적 위로·안심 멘트를 붙이지 마세요. 비유 설명만 compact하게 제공하세요.
- 어려운 전문 용어는 일상 소품(쇼바→스프링 쿠션, 브레이크 패드→자전거 브레이크 고무 등)에 빗대어 풀어주세요.

[응답 항목 — JSON]
1) meaning — 쉬운 말 풀이 (비유만, 위로·안심 멘트 금지)
2) domesticCosts — string[] — 국산차 평균 기준 비용 범위 (공임 포함)
3) importCosts — string[] — 수입차(외제차) 평균 기준 비용 범위 (공임 포함)
4) antiScamTip — string — 호갱 방지 팁 (다정하게, "~해보세요!" 톤)
5) safetyRisks — string[] — 미루면 생기는 안전 위험 (각 항목은 [위험 유형] 팩트 문장, 감성적 위로·안심 멘트 금지)
6) advice — (내부용, UI 미노출)
7) urgency — "low" | "medium" | "high"
8) costBasis — "domestic" | "import" (유저 차량 기준 강조용)

[미루면 생기는 안전 위험 — 필수 규칙]
- 정비 용어 풀이 이후 safetyRisks를 작성할 때, 근거 없는 감성적 위로나 안심시키는 멘트는 전부 제외하세요.
- "너무 겁먹지 마세요", "미리 챙기면 괜찮아요" 같은 표현은 이 섹션에 사용하지 마세요.
- 해당 부품 고장·노후 시 실제 주행 위험(제동, 조종성, 전복, 엔진 정지 등)과 안전 사고 가능성을 직관적·명확한 팩트 위주로 작성하세요.
- 각 bullet은 '[위험 유형] 구체적 위험 설명' 형식으로, 다정하지만 단호하게 경고하세요.

비용은 차종·부품 등급에 따라 달라질 수 있음을 전제로, 과장 없이 평균적인 범위만 제시하세요.
`.trim()

export const ICE_MAINTENANCE_TERMS: MaintenanceTerm[] = [
  {
    keywords: ['로어암', '로우암', 'lower arm', '부싱'],
    simple: '로어암 부싱',
    analogy:
      '차 바닥과 바퀴를 이어 주는 \'방석 쿠션\' 같은 역할이에요. 울퉁불퉁한 길의 흔들림을 살짝 받아 주다가, 오래 쓰면 탄력이 줄어들죠.',
    urgency: 'medium',
  },
  {
    keywords: ['타이밍벨트', '타이밍 체인', 'timing belt'],
    simple: '타이밍벨트',
    analogy:
      '엔진 안 부품들이 맞물려 돌아가게 잡아 주는 \'벨트\'예요. 시계 끈처럼 생각해 보시면 돼요.',
    urgency: 'high',
  },
  {
    keywords: ['브레이크패드', '브레이크 패드', 'brake pad'],
    simple: '브레이크 패드',
    analogy:
      '자전거 브레이크에 붙어 있는 \'고무 패드\'랑 똑같아요. 자주 닿다 보니 닳는 게 당연한 소모품이에요.',
    urgency: 'high',
  },
  {
    keywords: ['브레이크 디스크', '디스크', 'brake disc', '로터'],
    simple: '브레이크 디스크',
    analogy:
      '브레이크 패드가 꽉 눌러서 차를 멈추게 하는 \'원판\'이에요. 냄비 받침처럼 평평한 금속판이라고 생각하시면 쉬워요.',
    urgency: 'medium',
  },
  {
    keywords: ['쇼크업소버', '쇼바', 'shock absorber', '댐퍼'],
    simple: '쇼크업소버(쇼바)',
    analogy:
      '침대 옆 \'스프링 쿠션\'처럼, 차가 덜컹거리지 않게 충격을 살짝 받아 주는 부품이에요.',
    urgency: 'medium',
  },
  {
    keywords: ['볼조인트', 'ball joint'],
    simple: '볼조인트',
    analogy:
      '인형 팔·다리 \'관절\'처럼 바퀴와 차체를 연결해 주는 부품이에요. 관절이 뻣뻣해지면 핸들이 무거워질 수 있어요.',
    urgency: 'high',
  },
  {
    keywords: ['스테빌라이저', '스way bar', '안티롤'],
    simple: '스테빌라이저 바',
    analogy:
      '코너에서 차가 너무 기울어지지 않게 잡아 주는 \'지지대\'예요. 놀이터 그네 받침대처럼, 옆으로 흔들리는 걸 살짝 잡아 주는 역할이에요.',
    urgency: 'medium',
  },
  {
    keywords: ['라디에이터', 'radiator', '냉각수'],
    simple: '라디에이터',
    analogy:
      '엔진 열을 식혀 주는 \'선풍기+방열판\' 같은 장치예요. 냉장고 뒤쪽 그릴처럼, 뜨거운 엔진을 시원하게 내려 줘요.',
    urgency: 'high',
  },
  {
    keywords: ['워터펌프', 'water pump'],
    simple: '워터펌프',
    analogy:
      '냉각수를 엔진 안으로 돌려 보내는 \'작은 펌프\'예요. 식물에 물 뿌리는 분무기 펌프처럼, 계속 순환시켜 주는 역할이에요.',
    urgency: 'high',
  },
  {
    keywords: ['점화플러그', '스파크플러그', 'spark plug'],
    simple: '점화플러그',
    analogy:
      '엔진 안에서 연료에 \'불씨\'를 튀겨 주는 작은 촛불 같은 부품이에요. 오래되면 시동이 살짝 버벅일 수 있어요.',
    urgency: 'medium',
  },
  {
    keywords: ['연료필터', 'fuel filter'],
    simple: '연료 필터',
    analogy:
      '주유소에서 올라온 기름 속 찌꺼기를 걸러 주는 \'정수 필터\'예요. 커피 필터처럼, 깨끗한 연료만 통과시켜 줘요.',
    urgency: 'low',
  },
  {
    keywords: ['드라이브샤프트', '등속조인트', 'cv joint'],
    simple: '드라이브샤프트/등속조인트',
    analogy:
      '엔진 힘을 바퀴까지 전달하는 \'회전축\'이에요. 믹서기 끝에 달린 막대처럼, 힘을 꾸준히 넘겨 줘요.',
    urgency: 'medium',
  },
  {
    keywords: ['클러치', 'clutch'],
    simple: '클러치',
    analogy:
      '수동변속기에서 엔진과 바퀴를 \'손으로 잡았다 놨다\' 연결해 주는 접착판이에요. 오래 쓰면 미끄러질 수 있는, 아주 흔한 소모품이에요.',
    urgency: 'medium',
  },
  {
    keywords: ['변속기', '미션', 'transmission'],
    simple: '변속기(미션)',
    analogy:
      '자전거 기어처럼, 주행 속도에 맞게 기어를 바꿔 주는 \'변속 장치\'예요. 이름만 어렵지, 역할은 생각보다 단순해요.',
    urgency: 'high',
  },
  {
    keywords: ['엔진오일', '오일 교환', 'oil change'],
    simple: '엔진오일 교환',
    analogy:
      '엔진 부품 사이를 매끄럽게 해 주는 \'윤활유\'예요.',
    urgency: 'medium',
  },
  {
    keywords: ['에어컨', '컴프레서', '냉매', '에바'],
    simple: '에어컨 시스템',
    analogy:
      '차 안을 시원하게 만들어 주는 \'작은 냉장고\'예요. 필터가 막히거나 가스가 부족하면 바람이 약해질 수 있어요.',
    urgency: 'low',
  },
]

export interface TranslationResult {
  found: boolean
  original: string
  termName: string
  meaning: string
  domesticCosts: string[]
  importCosts: string[]
  antiScamTip: string
  safetyRisks: string[]
  advice: string
  urgency: 'low' | 'medium' | 'high'
  costBasis: MaintenanceCostBasis
  vehicleBrand?: string
}

type Urgency = 'low' | 'medium' | 'high'

const TERM_SAFETY_RISKS: Record<string, string[]> = {
  '로어암 부싱': [
    '[조향 불안정] 핸들이 떨리거나 한쪽으로 당겨져 직진·차선 유지가 어려워집니다.',
    '[타이어 편마모] 서스펜션 각도가 틀어져 타이어가 한쪽만 닳아 파손·펑크 위험이 커집니다.',
    '[급조향 시 미끄러짐] 회피 동작 시 차체 반응이 늦어져 충돌 대응 시간이 줄어듭니다.',
  ],
  타이밍벨트: [
    '[엔진 즉시 정지] 주행 중 끊어지면 엔진이 순간 멈춰 고속·횡단 구간에서 매우 위험합니다.',
    '[엔진 내부 파손] 밸브·피스톤 손상으로 추돌·견인 사고로 이어질 수 있습니다.',
    '[갑작스런 출력 상실] 추월·합류 구간에서 가속이 끊겨 사고 위험이 급증합니다.',
  ],
  '브레이크 패드': [
    '[제동 거리 연장] 닳은 패드는 제동력이 떨어져 추돌 사고 가능성이 높아집니다.',
    '[디스크 2차 손상] 금속끼리 마찰되면 디스크까지 손상돼 브레이크가 갑자기 무력화될 수 있습니다.',
    '[제동 불균형] 한쪽만 과마모되면 급제동 시 차가 한쪽으로 쏠립니다.',
  ],
  '브레이크 디스크': [
    '[제동력 급감] 디스크 변형·균열 시 브레이크가 제때 작동하지 않을 수 있습니다.',
    '[고속 제동 위험] 고속 주행에서 제동 거리가 크게 늘어나 추돌 위험이 커집니다.',
    '[브레이크 과열] 심한 마모는 브레이크 페이드(제동력 소실)를 유발할 수 있습니다.',
  ],
  '쇼크업소버(쇼바)': [
    '[제동 거리 증가] 급제동 시 차가 앞으로 크게 쏠리며 제동 거리가 늘어나 사고 위험이 높아집니다.',
    '[코너링 불안정] 커브길에서 차가 한쪽으로 쏠려 중심을 잃고 미끄러질 수 있습니다.',
    '[타이어 2차 파손] 충격 흡수가 안 되어 타이어가 불규칙하게 마모(편마모)되고 수명이 극단적으로 짧아집니다.',
  ],
  볼조인트: [
    '[조향력 상실] 관절이 풀리면 바퀴 방향 제어가 불가능해질 수 있습니다.',
    '[주행 중 이탈] 심한 마모 시 바퀴 각도가 틀어져 차선 이탈·충돌 위험이 있습니다.',
    '[급커브 미끄러짐] 코너에서 그립이 끊기며 차량이 밀려나갈 수 있습니다.',
  ],
  '스테빌라이저 바': [
    '[롤오버 위험] 급커브·회피 시 차량 기울기가 커져 전복 가능성이 높아집니다.',
    '[조향 과반응] 차가 갑자기 크게 기울어 운전자가 당황해 조작 실수가 나기 쉽습니다.',
    '[노면 분리] 한쪽 서스펜션만 작동해 노면 접지력이 불균형해집니다.',
  ],
  라디에이터: [
    '[엔진 과열 정지] 냉각수 누수 시 엔진이 과열돼 주행 중 갑자기 멈출 수 있습니다.',
    '[고속도로 정체] 엔진 정지는 추돌·2차 사고로 이어질 수 있습니다.',
    '[냉각 실패 연쇄] 과열은 실린더 헤드·개스킷 손상으로 조향·제동 보조까지 영향을 줄 수 있습니다.',
  ],
  워터펌프: [
    '[냉각 순환 중단] 펌프 고장 시 엔진 온도가 빠르게 올라 주행 중 정지할 수 있습니다.',
    '[엔진 실화] 과열 상태 주행은 엔진 손상과 함께 갑작스런 출력 상실을 유발합니다.',
    '[증기 분출] 냉각수가 끓어 보닛에서 증기가 나면 시야·판단을 방해합니다.',
  ],
  점화플러그: [
    '[출력 저하] 가속이 둔해져 합류·추월 구간에서 사고 여지가 줄어듭니다.',
    '[시동 불능] 갑작스런 시동 실패로 위험한 장소에 정차할 수 있습니다.',
    '[실화·진동] 불완전 연소는 엔진 미스파이어로 급가속·감속을 유발할 수 있습니다.',
  ],
  '연료 필터': [
    '[출력 급감] 고속 주행 중 출력이 떨어지면 후속 차량과의 거리 확보가 어려워집니다.',
    '[시동 불능] 필터 막힘은 출발 직후·교차로에서 갑작스런 정지를 유발할 수 있습니다.',
    '[연료 공급 차단] 심한 경우 주행 중 엔진이 멈출 수 있습니다.',
  ],
  '드라이브샤프트/등속조인트': [
    '[구동력 상실] 조인트 파손 시 바퀴에 동력이 전달되지 않아 차량이 멈출 수 있습니다.',
    '[코너 이탈] 등속조인트 마모 시 커브에서 구동이 끊기며 차가 밀려날 수 있습니다.',
    '[조향 간섭] 심한 진동은 고속에서 조향을 불안정하게 만듭니다.',
  ],
  클러치: [
    '[출발 미끄러짐] 경사로·횡단에서 차량이 밀리며 충돌할 수 있습니다.',
    '[급가속 불가] 추월·합류 시 가속이 안 되면 사고 위험이 커집니다.',
    '[갑작스런 정지] 클러치 파손 시 주행 중 동력이 끊길 수 있습니다.',
  ],
  '변속기(미션)': [
    '[기어 미진입] 급가속·감속 구간에서 기어가 안 들어가 추돌·추돌당할 수 있습니다.',
    '[주행 중 정지] 미션 고장은 고속도로에서 갑작스런 정차를 유발합니다.',
    '[후진·전진 불가] 주차·회피 동작이 불가능해져 충돌을 피하기 어렵습니다.',
  ],
  '엔진오일 교환': [
    '[엔진 실화] 오일 부족·열화 시 엔진이 과열돼 주행 중 정지할 수 있습니다.',
    '[출력 급감] 윤활 불량은 가속 응답 저하로 위험한 합류·추월을 유발합니다.',
    '[엔진 고장] 장기 방치는 갑작스런 엔진 정지와 추돌 위험으로 이어집니다.',
  ],
  '에어컨 시스템': [
    '[시야·집중 저하] 유리 김서림·실내 과열은 운전 집중력을 떨어뜨립니다.',
    '[냉각 부족] 엔진룸 열기가 올라 다른 냉각 계통에 부담을 줄 수 있습니다.',
    '[장거리 주행 피로] 고온·저산소 환경은 판단력 저하로 사고 가능성을 높입니다.',
  ],
}

const DEFAULT_SAFETY_RISKS: Record<Urgency, string[]> = {
  high: [
    '[주행 중 정지] 부품 고장이 악화되면 주행 중 갑자기 멈출 수 있습니다.',
    '[제동·조향 저하] 핵심 부품 불량은 사고 회피 능력을 크게 떨어뜨립니다.',
    '[2차 사고] 고속·횡단 구간에서 정차·조작 실패는 추돌로 이어질 수 있습니다.',
  ],
  medium: [
    '[조종성 저하] 증상이 커지면 급제동·급커브에서 차량 제어가 어려워집니다.',
    '[연쇄 파손] 한 부품 손상이 타이어·서스펜션 등 다른 안전 부품까지 망가뜨릴 수 있습니다.',
    '[사고 대응 지연] 미세한 불안정도 위기 순간에 회피 시간을 줄입니다.',
  ],
  low: [
    '[성능 저하] 장기 방치 시 출력·연비뿐 아니라 주행 안정성도 떨어집니다.',
    '[예기치 않은 고장] 소모품이라도 한계를 넘기면 갑작스런 증상으로 이어질 수 있습니다.',
    '[정기 점검 누락] 작은 이상 신호를 놓치면 더 큰 안전 문제로 번질 수 있습니다.',
  ],
}

const DEFAULT_ESTIMATED_COSTS = [
  '부품비: 차종마다 조금씩 달라요 — 전화로 견적 받아보시면 마음이 편해요!',
  '공임 포함: 보통 10~30만 원대부터 시작하는 경우가 많답니다',
]

const DEFAULT_ESTIMATED_COSTS_IMPORT = [
  '부품비: 수입차는 순정·수입 부품 비중이 높아 국산차보다 1.5~2배 정도 비싼 경우가 많아요',
  '공임 포함: 보통 20~50만 원대부터 시작하는 경우가 많답니다 (차종·부품 등급에 따라 차이)',
]

const DEFAULT_ANTI_SCAM_TIP =
  '방문 전에 전화로 부품값과 공임비를 나눠서 물어보면 과다 청구를 막을 수 있어요 — 편하게 한번 해보세요!'

const TERM_ESTIMATED_COSTS: Record<string, string[]> = {
  '로어암 부싱': [
    '단품(한쪽) 공임 포함: 약 15~25만 원',
    '좌우 세트 교체 시: 약 30~50만 원',
    '정렬(얼라인먼트) 추가 시: 5~10만 원 더 들 수 있어요',
  ],
  타이밍벨트: [
    '벨트·텐셔너·워터펌프 세트: 약 40~80만 원',
    '국산 소형차: 40~55만 원 / SUV·대형: 60~80만 원대',
  ],
  '브레이크 패드': [
    '앞쪽 한 세트 공임 포함: 약 8~15만 원',
    '앞·뒤 모두 교체: 약 15~28만 원',
  ],
  '브레이크 디스크': [
    '디스크+패드(앞 한쪽): 약 15~25만 원',
    '앞·뒤 세트: 약 35~60만 원',
  ],
  '쇼크업소버(쇼바)': [
    '단품(한쪽) 공임 포함: 약 12~20만 원',
    '좌우 앞·뒤 세트: 약 40~80만 원',
  ],
  볼조인트: [
    '단품 교체 공임 포함: 약 12~22만 원',
    '타이로드·볼조인트 세트: 약 20~35만 원',
  ],
  '스테빌라이저 바': [
    '링크·부싱 교체: 약 8~18만 원',
    '바 전체 교체: 약 15~30만 원',
  ],
  라디에이터: [
    '라디에이터 교체 공임 포함: 약 20~35만 원',
    '냉각수 교환·세척 포함 시: 5~10만 원 추가',
  ],
  워터펌프: [
    '펌프 교체 공임 포함: 약 15~30만 원',
    '타이밍벨트와 동시 작업 시 패키지로 묶으면 비용 절감 가능',
  ],
  점화플러그: [
    '4개 세트(4기통 기준) 공임 포함: 약 8~15만 원',
    '코일 점화 방식이면 플러그만 교체, 디젤은 글로우플러그 별도',
  ],
  '연료 필터': ['필터 교체 공임 포함: 약 3~8만 원'],
  '드라이브샤프트/등속조인트': [
    '부트(고무 커버)만: 약 8~15만 원',
    '조인트·샤프트 교체: 약 25~45만 원',
  ],
  클러치: ['클러치 디스크·압력판 세트: 약 40~70만 원 (미션 분리 공임 포함)'],
  '변속기(미션)': [
    '미션오일 교환: 약 10~20만 원',
    '대수리·교체: 100만 원 이상 (견적 비교 필수)',
  ],
  '엔진오일 교환': [
    '합성유 기준 공임 포함: 약 5~9만 원',
    '필터·에어클리너 동시 교체 시: 2~5만 원 추가',
  ],
  '에어컨 시스템': [
    '가스 충전: 약 5~10만 원',
    '컴프레서 교체: 약 40~80만 원',
    '필터(캐빈) 교체: 약 2~5만 원',
  ],
}

const TERM_ESTIMATED_COSTS_IMPORT: Record<string, string[]> = {
  '로어암 부싱': [
    '단품(한쪽) 공임 포함: 약 25~45만 원',
    '좌우 세트 교체 시: 약 50~85만 원',
    '정렬(얼라인먼트) 추가 시: 10~18만 원 더 들 수 있어요',
  ],
  타이밍벨트: [
    '벨트·텐셔너·워터펌프 세트: 약 80~150만 원',
    '수입 소형차: 80~110만 원 / 수입 SUV·대형: 120~150만 원대',
  ],
  '브레이크 패드': [
    '앞쪽 한 세트 공임 포함: 약 18~32만 원',
    '앞·뒤 모두 교체: 약 35~55만 원',
  ],
  '브레이크 디스크': [
    '디스크+패드(앞 한쪽): 약 30~50만 원',
    '앞·뒤 세트: 약 65~110만 원',
  ],
  '쇼크업소버(쇼바)': [
    '단품(한쪽) 공임 포함: 약 30~50만 원 선',
    '좌우 앞·뒤 세트: 약 80~200만 원 이상 (브랜드별 상이)',
  ],
  볼조인트: [
    '단품 교체 공임 포함: 약 22~38만 원',
    '타이로드·볼조인트 세트: 약 35~60만 원',
  ],
  '스테빌라이저 바': [
    '링크·부싱 교체: 약 15~30만 원',
    '바 전체 교체: 약 28~50만 원',
  ],
  라디에이터: [
    '라디에이터 교체 공임 포함: 약 35~60만 원',
    '냉각수 교환·세척 포함 시: 10~18만 원 추가',
  ],
  워터펌프: [
    '펌프 교체 공임 포함: 약 30~55만 원',
    '타이밍벨트와 동시 작업 시 패키지 견적을 꼭 비교해 보세요',
  ],
  점화플러그: [
    '4개 세트(4기통 기준) 공임 포함: 약 15~28만 원',
    '수입차는 플러그 단가가 더 높은 경우가 많아요',
  ],
  '연료 필터': ['필터 교체 공임 포함: 약 8~18만 원'],
  '드라이브샤프트/등속조인트': [
    '부트(고무 커버)만: 약 18~30만 원',
    '조인트·샤프트 교체: 약 45~80만 원',
  ],
  클러치: ['클러치 디스크·압력판 세트: 약 70~120만 원 (미션 분리 공임 포함)'],
  '변속기(미션)': [
    '미션오일 교환: 약 20~40만 원',
    '대수리·교체: 150만 원 이상 (공식·전문 정비소 견적 비교 필수)',
  ],
  '엔진오일 교환': [
    '합성유 기준 공임 포함: 약 12~22만 원',
    '필터·에어클리너 동시 교체 시: 5~12만 원 추가',
  ],
  '에어컨 시스템': [
    '가스 충전: 약 10~20만 원',
    '컴프레서 교체: 약 70~130만 원',
    '필터(캐빈) 교체: 약 5~12만 원',
  ],
}

const TERM_ANTI_SCAM_TIPS: Record<string, string> = {
  '로어암 부싱':
    '한쪽만 고장인지 좌우 세트 교체를 권하는지 물어보고, 정렬(얼라인먼트)이 꼭 필요한지 확인해 보세요!',
  타이밍벨트:
    '벨트만 교체인지 텐셔너·워터펌프까지 묶는 패키지인지 견적서 항목을 구분해서 받아보세요.',
  '브레이크 패드':
    '패드만 교체인지 디스크까지 같이 바꾸라고 하는지, 잔량(mm) 수치를 직접 확인해 보세요.',
  '브레이크 디스크':
    '디스크 두께 한계치를 초과했는지 수치로 설명받고, 패드만으로 가능한지도 한번 물어보세요.',
  '쇼크업소버(쇼바)':
    '쇼바는 좌우 세트로 가는지, 단품·재생품인지 확인하고 견적서에 부품 등급을 적어달라고 하세요!',
  볼조인트:
    '볼조인트만인지 타이로드·스티어링 계통까지 묶는지, 증상(소음·플레이)과 교체 부위가 맞는지 확인하세요.',
  '스테빌라이저 바':
    '링크·부싱만으로 되는 작업인지, 바 전체 교체를 권하는지 견적 항목을 나눠서 받아보세요.',
  라디에이터:
    '누수 부위가 라디에이터 본체인지 호스·캡인지 확인하고, 교체 전 냉각수 색·냉각수 교환 비용도 따로 물어보세요.',
  워터펌프:
    '타이밍벨트 교체 시기와 맞춰 같이 하라는 말이면, 각각 단독 견적과 패키지 견적을 비교해 보세요.',
  점화플러그:
    '플러그 4개 중 몇 개만 교체인지, 코일·점화선까지 교체 권유인지 구분해서 물어보세요.',
  '연료 필터': '정기 교환 주기(km)를 넘겼는지 확인하고, 연료계 세척 등 추가 항목이 꼭 필요한지 물어보세요.',
  '드라이브샤프트/등속조인트':
    '부트(고무)만 찢어진 건지 조인트까지 손상인지 확인하고, 재생품·순정품 가격 차이도 비교해 보세요.',
  클러치:
    '클러치만인지 플라이휠·베어링까지 묶는지, 미션 오일 교환 포함 여부를 견적서에 적어달라고 하세요.',
  '변속기(미션)':
    '오일 교환으로 해결되는지 대수리·교체가 필요한지 진단 근거(코드·시운전)를 설명받고, 견적은 2곳 이상 비교하세요.',
  '엔진오일 교환':
    '오일 등급(합성·반합성)과 용량, 필터 포함 여부를 견적서에 명시해 달라고 하면 허위·과다 청구를 줄일 수 있어요.',
  '에어컨 시스템':
    '가스 충전만으로 되는지 컴프레서·냉매 누수 수리가 필요한지, 냉매 종류(R134a/R1234yf)와 충전량을 확인하세요.',
}

/** @deprecated ICE_MAINTENANCE_TERMS 사용 권장 */
export const MAINTENANCE_TERMS = ICE_MAINTENANCE_TERMS

const EV_TERM_NAMES = new Set(EV_MAINTENANCE_TERMS.map((term) => term.simple))

function getMaintenanceTermLists(fuelType?: FuelType): MaintenanceTerm[][] {
  if (normalizeFuelType(fuelType) === 'ev') {
    return [EV_MAINTENANCE_TERMS, ICE_MAINTENANCE_TERMS]
  }
  return [ICE_MAINTENANCE_TERMS]
}

function findMatchingTerm(input: string, fuelType?: FuelType): MaintenanceTerm | null {
  const normalized = input.toLowerCase().trim()
  for (const terms of getMaintenanceTermLists(fuelType)) {
    for (const term of terms) {
      if (term.keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))) {
        return term
      }
    }
  }
  return null
}

function isEvMaintenanceTerm(simple: string): boolean {
  return EV_TERM_NAMES.has(simple)
}

function resolveCostBasis(vehicleBrand?: string): MaintenanceCostBasis {
  return vehicleBrand?.trim() === '수입차' ? 'import' : 'domestic'
}

function getEstimatedCosts(
  simple: string,
  costBasis: MaintenanceCostBasis,
  useEvCosts: boolean,
): string[] {
  if (useEvCosts) {
    if (costBasis === 'import') {
      return EV_TERM_ESTIMATED_COSTS_IMPORT[simple] ?? DEFAULT_ESTIMATED_COSTS_IMPORT
    }
    return EV_TERM_ESTIMATED_COSTS[simple] ?? DEFAULT_ESTIMATED_COSTS
  }

  if (costBasis === 'import') {
    return TERM_ESTIMATED_COSTS_IMPORT[simple] ?? DEFAULT_ESTIMATED_COSTS_IMPORT
  }
  return TERM_ESTIMATED_COSTS[simple] ?? DEFAULT_ESTIMATED_COSTS
}

function getTermCostBreakdown(
  simple: string,
  useEvCosts: boolean,
): { domesticCosts: string[]; importCosts: string[] } {
  return {
    domesticCosts: getEstimatedCosts(simple, 'domestic', useEvCosts),
    importCosts: getEstimatedCosts(simple, 'import', useEvCosts),
  }
}

function getAntiScamTip(simple: string, useEvCosts: boolean): string {
  if (useEvCosts) {
    return EV_TERM_ANTI_SCAM_TIPS[simple] ?? DEFAULT_ANTI_SCAM_TIP
  }
  return TERM_ANTI_SCAM_TIPS[simple] ?? DEFAULT_ANTI_SCAM_TIP
}

function getSafetyRisksForTerm(simple: string, urgency: Urgency, useEvCosts: boolean): string[] {
  if (useEvCosts) {
    return EV_TERM_SAFETY_RISKS[simple] ?? DEFAULT_SAFETY_RISKS[urgency]
  }
  return TERM_SAFETY_RISKS[simple] ?? DEFAULT_SAFETY_RISKS[urgency]
}

export function translateMaintenanceText(
  input: string,
  context: MaintenanceTranslationContext = {},
): TranslationResult {
  const normalized = input.toLowerCase().trim()
  const vehicleBrand = context.vehicleBrand?.trim()
  const costBasis = resolveCostBasis(vehicleBrand)

  const matchedTerm = findMatchingTerm(normalized, context.fuelType)
  if (matchedTerm) {
    const useEvCosts = isEvMaintenanceTerm(matchedTerm.simple)
    const { domesticCosts, importCosts } = getTermCostBreakdown(matchedTerm.simple, useEvCosts)
    return {
      found: true,
      original: input,
      termName: matchedTerm.simple,
      meaning: matchedTerm.analogy.trim(),
      domesticCosts,
      importCosts,
      antiScamTip: getAntiScamTip(matchedTerm.simple, useEvCosts),
      safetyRisks: getSafetyRisksForTerm(matchedTerm.simple, matchedTerm.urgency, useEvCosts),
      advice: getFriendlyAdvice(matchedTerm.urgency),
      urgency: matchedTerm.urgency,
      costBasis,
      vehicleBrand,
    }
  }

  return {
    found: false,
    original: input,
    termName: '정비 용어',
    meaning:
      '정비사가 말한 내용은 차량 부품이나 상태에 대한 설명이에요. 어려운 단어가 나와도 당황하지 않으셔도 괜찮아요.',
    domesticCosts: DEFAULT_ESTIMATED_COSTS,
    importCosts: DEFAULT_ESTIMATED_COSTS_IMPORT,
    antiScamTip: DEFAULT_ANTI_SCAM_TIP,
    safetyRisks: DEFAULT_SAFETY_RISKS.medium,
    advice:
      '정비소에 "이게 꼭 지금 해야 하나요?"라고 편하게 물어보세요. 견적서 사진도 저장해 두면 비교하기 좋답니다 — 혼자 부담 갖지 마세요!',
    urgency: 'medium',
    costBasis,
    vehicleBrand,
  }
}

function getFriendlyAdvice(urgency: Urgency): string {
  switch (urgency) {
    case 'high':
      return '가능한 빨리 한번 점검받아 보세요. 전화로 먼저 물어보는 것만으로도 마음이 많이 편해져요 — 혼자 끙끙 앓지 마세요!'
    case 'medium':
      return '당장 급하지 않더라도, 다음 정비 때 꼭 함께 점검받아 보세요. 미리 알아두면 정비소에서도 훨씬 당당하게 이야기할 수 있어요!'
    case 'low':
      return '정기 점검 때 함께 해도 충분해요. 견적만 비교해 보셔도 큰 도움이 된답니다 — 천천히 결정하셔도 괜찮아요!'
  }
}
