import type { Car } from '../types'

export interface ModelBenchmarkItem {
  km: number
  title: string
  description: string
}

export interface ModelBenchmark {
  keywords: string[]
  vehicleTypes: string[]
  label: string
  avgAnnualKm: number
  checks: ModelBenchmarkItem[]
  failures: ModelBenchmarkItem[]
}

export const VEHICLE_TYPES = ['세단', 'SUV', '해치백', '경차', 'RV/미니밴', '트럭/승합', '기타'] as const

export const MODEL_BENCHMARKS: ModelBenchmark[] = [
  {
    keywords: ['아반떼', 'avante'],
    vehicleTypes: ['세단'],
    label: '현대 아반떼',
    avgAnnualKm: 12000,
    checks: [
      { km: 10000, title: '엔진오일·필터 교환', description: '아반떼 평균 첫 교환 시점이에요.' },
      { km: 40000, title: '브레이크 패드 점검', description: '도심 주행이 많으면 더 빨리 닳을 수 있어요.' },
      { km: 60000, title: '타이밍벨트/체인 점검', description: '연식별 교환 주기를 확인하세요.' },
      { km: 80000, title: '변속기 오일 점검', description: '미션 오일 상태를 확인하는 시기예요.' },
    ],
    failures: [
      { km: 70000, title: '로어암 부싱 마모', description: '하체에서 딱딱 소리, 핸들 떨림이 나타날 수 있어요.' },
      { km: 100000, title: 'EGR·흡기 카본', description: '출력 저하, 연비 악화 원인이 될 수 있어요.' },
    ],
  },
  {
    keywords: ['쏘나타', 'sonata'],
    vehicleTypes: ['세단'],
    label: '현대 쏘나타',
    avgAnnualKm: 14000,
    checks: [
      { km: 10000, title: '엔진오일 교환', description: '정기 교환으로 엔진 수명을 지켜요.' },
      { km: 50000, title: '냉각수·워터펌프 점검', description: '쏘나타에서 자주 점검하는 항목이에요.' },
      { km: 80000, title: '구동축/등속조인트', description: '코너에서 뚜둑 소리가 나면 점검하세요.' },
    ],
    failures: [
      { km: 90000, title: 'Theta 엔진 오일 소모', description: '오일게이지를 자주 확인하세요.' },
      { km: 120000, title: '변속기 밸브바디', description: '기어 변속이 뻑뻑해지면 점검이 필요해요.' },
    ],
  },
  {
    keywords: ['쏘렌토', 'sorento'],
    vehicleTypes: ['SUV'],
    label: '기아 쏘렌토',
    avgAnnualKm: 15000,
    checks: [
      { km: 10000, title: '엔진오일·에어필터', description: 'SUV는 무게 때문에 소모가 빠를 수 있어요.' },
      { km: 40000, title: '4WD 드라이브라인', description: '사륜 점검을 권장해요.' },
      { km: 60000, title: '브레이크 디스크', description: '차체가 무거워 디스크 마모가 빠른 편이에요.' },
    ],
    failures: [
      { km: 80000, title: '쇼크업소버(쇼바)', description: '승차감이 딱딱해지면 교체를 검토하세요.' },
      { km: 110000, title: '전자식 4WD 모듈', description: '4WD 전환 이상 시 점검이 필요해요.' },
    ],
  },
  {
    keywords: ['스포티지', 'sportage'],
    vehicleTypes: ['SUV'],
    label: '기아 스포티지',
    avgAnnualKm: 13000,
    checks: [
      { km: 10000, title: '엔진오일 교환', description: '첫 정기 교환 시점이에요.' },
      { km: 50000, title: '타이어·얼라인먼트', description: 'SUV 타이어 마모를 확인하세요.' },
      { km: 70000, title: '배터리 교체 검토', description: '평균 3~4년, 7만 km 전후 교체가 많아요.' },
    ],
    failures: [
      { km: 60000, title: 'DCT 변속기 점검', description: '출발 시 떨림·변속 끊김이 있으면 점검하세요.' },
      { km: 90000, title: '로우암/볼조인트', description: '하체 소음·핸들 유격을 확인하세요.' },
    ],
  },
  {
    keywords: ['그랜저', 'grandeur', 'GN7'],
    vehicleTypes: ['세단'],
    label: '현대 그랜저',
    avgAnnualKm: 16000,
    checks: [
      { km: 10000, title: '엔진오일 교환', description: '대형 세단도 정기 교환은 필수예요.' },
      { km: 60000, title: '서스펜션 점검', description: '무게가 있어 쇼바·부싱 점검 시기예요.' },
    ],
    failures: [
      { km: 80000, title: '에어서스펜션(해당 시)', description: '차 높이 이상·경고등이 켜지면 점검하세요.' },
      { km: 100000, title: '냉각시스템', description: '과열·냉각수 누수를 주의하세요.' },
    ],
  },
  {
    keywords: ['모닝', 'morning', '레이', 'ray'],
    vehicleTypes: ['경차'],
    label: '경차 (모닝/레이 등)',
    avgAnnualKm: 10000,
    checks: [
      { km: 10000, title: '엔진오일 교환', description: '경차도 1만 km 전후 교환이 일반적이에요.' },
      { km: 50000, title: '타이밍 체인 점검', description: '소음이 커지면 점검하세요.' },
    ],
    failures: [
      { km: 60000, title: '클러치/변속기', description: '수동·CVT 모두 마모 점검 시기예요.' },
      { km: 80000, title: '에어컨 컴프레서', description: '냉방 약화 시 가스·컴프레서를 확인하세요.' },
    ],
  },
]

export const GENERIC_BENCHMARK: ModelBenchmark = {
  keywords: [],
  vehicleTypes: ['기타'],
  label: '일반 승용차',
  avgAnnualKm: 12000,
  checks: [
    { km: 10000, title: '엔진오일·필터 교환', description: '대부분 차량의 기본 정기 항목이에요.' },
    { km: 40000, title: '타이어·브레이크 점검', description: '마모 상태를 확인하세요.' },
    { km: 60000, title: '냉각수·배터리 점검', description: '장기 주행 전 종합 점검을 권장해요.' },
    { km: 80000, title: '구동계·서스펜션', description: '하체 소음·진동을 확인하세요.' },
  ],
  failures: [
    { km: 70000, title: '서스펜션 부싱 마모', description: '핸들 떨림·탁탁 소음이 흔한 증상이에요.' },
    { km: 100000, title: '변속기·엔진 노후', description: '100,000km 전후 종합 진단을 추천해요.' },
  ],
}

export function findModelBenchmark(car: Car): ModelBenchmark {
  const search = `${car.vehicleType} ${car.model}`.toLowerCase()

  const matched = MODEL_BENCHMARKS.find((b) =>
    b.keywords.some((k) => search.includes(k.toLowerCase()))
  )
  if (matched) return matched

  const byType = MODEL_BENCHMARKS.find((b) => b.vehicleTypes.includes(car.vehicleType))
  return byType ?? GENERIC_BENCHMARK
}
