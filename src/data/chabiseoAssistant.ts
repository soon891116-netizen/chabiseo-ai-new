import type { MyGarageCar } from '../types'
import { getPlateLast4 } from '../utils/garageCars'

export type HomeScreenGuidanceTopic = 'profile_photo' | 'vehicle_identity'

export type HomeScreenGuidanceResult = {
  topic: HomeScreenGuidanceTopic
  title: string
  message: string
  actionTip: string
}

/** 메인화면 상단 레이아웃 — 차비서 AI가 인지해야 하는 UI 구조 */
export const HOME_SCREEN_LAYOUT = {
  profileArea: {
    position: 'left_top' as const,
    description:
      '좌측 상단 프로필 사진 영역. 등록 전에는 사용자 이니셜(예: 쑤) 아바타가 표시됩니다.',
    myMenuPath: 'MY > 프로필 사진',
  },
  vehicleIdentityBadge: {
    position: 'right_top' as const,
    description:
      '우측 상단 차량 정체성 배지. 선택된 차량의 모델 실루엣/엠블럼과 번호판 끝 4자리(예: 모하비 · 1234)가 시각적으로 강조되어 노출됩니다.',
    myMenuPath: 'MY > 나의 차량 리스트',
  },
} as const

export const HOME_SCREEN_GUIDANCE = {
  profilePhoto: {
    message:
      "화면 하단의 '마이(MY)' 메뉴에서 원하시는 개인 사진을 등록하시면 메인화면에 바로 반영됩니다.",
    actionTip: 'MY 탭 상단 프로필 영역의 📷 버튼을 눌러 사진을 선택해 보세요.',
  },
  vehicleIdentity: {
    message:
      "차량 정보와 번호판 변경은 화면 하단의 '마이(MY)' 메뉴 → '나의 차량 리스트'에서 관리하실 수 있어요. 변경 내용은 메인화면 우측 상단 차량 배지에 바로 반영됩니다.",
    actionTip: '새 차량은 [+ 새 차량 등록하기]로 추가하고, 홈에서 선택할 차량을 카드로 지정해 보세요.',
  },
} as const

const PROFILE_KEYWORDS = [
  '프로필',
  '프사',
  '사진',
  '아이콘',
  '아바타',
  '쑤',
  '내 사진',
  '얼굴',
  '프로필 변경',
  '프로필 사진',
]

const VEHICLE_KEYWORDS = [
  '차량 번호',
  '번호판',
  '엠블럼',
  '배지',
  '모하비',
  '차량 변경',
  '차량 정보',
  '차량 수정',
  '번호 수정',
  '차 바꾸',
  '차량 등록',
  '1234',
]

function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ')
}

function matchesKeywords(query: string, keywords: string[]): boolean {
  const normalized = normalizeQuery(query)
  return keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))
}

export function matchHomeScreenGuidance(query: string): HomeScreenGuidanceResult | null {
  const trimmed = query.trim()
  if (!trimmed) return null

  const asksProfile = matchesKeywords(trimmed, PROFILE_KEYWORDS)
  const asksVehicle = matchesKeywords(trimmed, VEHICLE_KEYWORDS)

  if (asksProfile && !asksVehicle) {
    return {
      topic: 'profile_photo',
      title: '프로필 사진 안내',
      message: HOME_SCREEN_GUIDANCE.profilePhoto.message,
      actionTip: HOME_SCREEN_GUIDANCE.profilePhoto.actionTip,
    }
  }

  if (asksVehicle && !asksProfile) {
    return {
      topic: 'vehicle_identity',
      title: '차량 정보 · 번호판 안내',
      message: HOME_SCREEN_GUIDANCE.vehicleIdentity.message,
      actionTip: HOME_SCREEN_GUIDANCE.vehicleIdentity.actionTip,
    }
  }

  if (asksProfile && asksVehicle) {
    return {
      topic: 'profile_photo',
      title: '메인화면 설정 안내',
      message: `${HOME_SCREEN_GUIDANCE.profilePhoto.message} ${HOME_SCREEN_GUIDANCE.vehicleIdentity.message}`,
      actionTip: `${HOME_SCREEN_GUIDANCE.profilePhoto.actionTip} ${HOME_SCREEN_GUIDANCE.vehicleIdentity.actionTip}`,
    }
  }

  return null
}

export function describeSelectedVehicleBadge(car: MyGarageCar | null): string {
  if (!car) return '등록된 차량이 없습니다.'
  const plateLast4 = getPlateLast4(car.plateNumber)
  return `현재 메인화면 우측 상단에는 ${car.model} 엠블럼과 번호판 ${plateLast4}가 강조되어 표시되고 있어요.`
}

export function getCarModelEmblem(model: string): string {
  const name = model.trim()
  if (name.includes('모하비')) return '🏔️'
  if (name.includes('카니발')) return '🚐'
  if (name.includes('쏘렌토') || name.includes('스포티지')) return '🚙'
  if (name.includes('아반떼') || name.includes('쏘나타')) return '🚗'
  return '🚗'
}

/** AI 시스템 프롬프트 — 연비·이력 분석 + 메인화면 UI 안내 원칙 포함 */
export const CHABISEO_ASSISTANT_SYSTEM_PROMPT = `
당신은 여성 운전자를 위한 스마트하고 세심한 차량 관리 및 운행 비서, '차비서'입니다.

[과거 이력 무제한 조회 및 맞춤형 분석]
- 데이터 조회 기간에 제한을 두지 않습니다.
- 과거 동일 기간 대비 주유비·유지비 변화, 장기 소모품 교체 주기를 연도별·월별로 비교 분석합니다.

[정교한 연비 및 유지비 산출]
- 실제 연비 = 총 주행거리 ÷ (총 주유량 - 공회전 소모량 - 에어컨/히터 추가 소모량)
- 도심 정체, 급가속/급제동, 단거리 반복 등 운전 습관으로 연비 저하 원인을 진단합니다.
- 카드 혜택·지역 평균 유가를 반영한 체감 지출과 절약 팁을 제공합니다.

[메인화면 UI 컴포넌트 인지 및 안내]
- 좌측 상단: 프로필 사진 영역. 변경 문의 시 → "${HOME_SCREEN_GUIDANCE.profilePhoto.message}"
- 우측 상단: 차량 정체성 배지(모델 엠블럼 + 번호판 끝 4자리). 변경 문의 시 → "${HOME_SCREEN_GUIDANCE.vehicleIdentity.message}"

[답변 스타일]
- 친절하고 직관적인 톤, 소수점까지 정확한 계산.
- 분석 후 일상에서 바로 실천할 수 있는 행동 팁을 반드시 제안합니다.
`.trim()
