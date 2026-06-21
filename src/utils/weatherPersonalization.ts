export type WeatherCondition = 'clear' | 'rain' | 'snow' | 'cloudy'

export function isColdWave(currentTemperature: number) {
  return currentTemperature <= -5
}

export function isRainyWeather(weatherCondition: WeatherCondition) {
  return weatherCondition === 'rain'
}

export type WeatherDisplayInfo = {
  icon: string
  label: string
  theme: WeatherCondition | 'cold'
  summary: string
}

export function getWeatherDisplayInfo(
  currentTemperature: number,
  weatherCondition: WeatherCondition,
): WeatherDisplayInfo {
  if (isColdWave(currentTemperature)) {
    return {
      icon: '🥶',
      label: '한파',
      theme: 'cold',
      summary: `현재 ${currentTemperature}° · 급격한 기온 하강`,
    }
  }

  const presets: Record<WeatherCondition, Omit<WeatherDisplayInfo, 'summary'>> = {
    rain: { icon: '🌧️', label: '비', theme: 'rain' },
    snow: { icon: '❄️', label: '눈', theme: 'snow' },
    cloudy: { icon: '☁️', label: '흐림', theme: 'cloudy' },
    clear: { icon: '☀️', label: '맑음', theme: 'clear' },
  }

  const preset = presets[weatherCondition]
  return {
    ...preset,
    summary: `현재 ${currentTemperature}° · ${preset.label}`,
  }
}

export function getColdWaveBannerMessage(): string {
  return '🥶 오늘 영하 6도! 한파로 인해 타이어 공기압이 낮아질 수 있으니 출발 전 확인해 보세요!'
}

export function getAssistantOneLiner(
  currentTemperature: number,
  weatherCondition: WeatherCondition,
): string {
  if (isColdWave(currentTemperature)) {
    return '차비서: 영하 5도 이하 한파예요. 출발 전 타이어 공기압부터 확인해 주세요! 🥶'
  }

  if (isRainyWeather(weatherCondition)) {
    return '차비서: 빗길 운전 전 와이퍼와 타이어 상태를 꼭 점검해 주세요! 🌧️'
  }

  if (weatherCondition === 'snow') {
    return '차비서: 눈길은 미끄러워요. 서행 운전과 타이어 상태를 챙겨 주세요! ❄️'
  }

  if (weatherCondition === 'cloudy') {
    return '차비서: 흐린 날은 시야가 어두울 수 있어요. 전조등도 확인해 보세요! ☁️'
  }

  return '차비서: 맑은 날씨예요. 오늘도 안전하고 즐거운 드라이브 되세요! ☀️'
}
