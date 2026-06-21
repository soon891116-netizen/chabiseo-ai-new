export type EmergencyHelpType = 'accident' | 'breakdown' | 'tire' | 'battery' | 'tow'

export function getEmergencyKeypad(type: EmergencyHelpType): 1 | 2 {
  return type === 'accident' ? 1 : 2
}

export function getEmergencyGuideMessage(companyName: string, type: EmergencyHelpType): string {
  const keypad = getEmergencyKeypad(type)
  return `가입하신 ${companyName} 긴급출동으로 연결해 드릴게요. 💕\n안내음이 나오면 키패드에서 [ ${keypad}번 ]을 누르시면 가장 빠릅니다.`
}

export function getEmergencyShortLabel(type: EmergencyHelpType): string {
  if (type === 'accident') return '사고 접수'
  if (type === 'tire') return '타이어·긴급출동'
  if (type === 'battery') return '배터리·긴급출동'
  if (type === 'tow') return '견인·긴급출동'
  return '고장·긴급출동'
}
