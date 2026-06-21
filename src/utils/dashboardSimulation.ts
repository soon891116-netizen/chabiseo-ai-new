/** 예시 계기판 SVG (데모용) */
export const EXAMPLE_DASHBOARD_PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280" viewBox="0 0 480 280">
  <rect width="480" height="280" rx="24" fill="#1a1a2e"/>
  <rect x="40" y="40" width="400" height="200" rx="16" fill="#0f0f1a"/>
  <text x="240" y="110" text-anchor="middle" fill="#888" font-size="14" font-family="sans-serif">SPEED</text>
  <text x="240" y="160" text-anchor="middle" fill="#fff" font-size="48" font-weight="bold" font-family="sans-serif">62</text>
  <circle cx="380" cy="80" r="22" fill="#f5a623" opacity="0.95"/>
  <text x="380" y="86" text-anchor="middle" fill="#fff" font-size="18" font-family="sans-serif">🔧</text>
  <text x="380" y="115" text-anchor="middle" fill="#f5a623" font-size="10" font-family="sans-serif">CHECK</text>
</svg>`)

export const SIMULATION_DIAGNOSIS = {
  lightName: '엔진 경고등 (노란색 - 주의)',
  icon: '🔧',
  meaning:
    '엔진의 전자제어 장치나 배기가스 관련 센서에 이상이 생겼을 때 켜지는 불이에요. 주유 후 주유구 캡이 제대로 안 닫혔을 때 켜지기도 해요.',
  friendlyMessage:
    '당장 멈추지 않아도 되지만 빠른 시일 내에 정비가 필요해요. 너무 걱정하지 마세요, 차비서가 함께할게요 💕',
  action:
    '당장 차가 멈추지는 않으니 너무 불안해하지 마세요! 다만 이번 주 내로 가까운 정비소에 방문해 점검을 받아보시는 것을 추천해요.',
}

export const ANALYSIS_LOADING_MS = 1500
