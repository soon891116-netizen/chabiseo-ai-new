import {
  type WeatherCondition,
  getColdWaveBannerMessage,
  getWeatherDisplayInfo,
  isColdWave,
} from '../utils/weatherPersonalization'
import {
  getUsedCarBriefingBanner,
  isCarProfileReady,
  type CarProfileMetrics,
} from '../utils/carProfile'

interface HomeWeatherSectionProps {
  currentTemperature: number
  weatherCondition: WeatherCondition
  carProfile: CarProfileMetrics | null
}

export default function HomeWeatherSection({
  currentTemperature,
  weatherCondition,
  carProfile,
}: HomeWeatherSectionProps) {
  console.log('Rendering HomeWeatherSection...', {
    hasProfile: carProfile != null,
    ready: carProfile ? isCarProfileReady(carProfile) : false,
  })

  const weatherInfo = getWeatherDisplayInfo(currentTemperature, weatherCondition)
  const showColdWaveBanner = isColdWave(currentTemperature)

  if (!carProfile || !isCarProfileReady(carProfile)) {
    return (
      <div className="home-weather-block">
        <section className="card home-weather-loading">
          <p className="home-weather-loading-text">데이터를 불러오는 중...</p>
        </section>
      </div>
    )
  }

  const usedCarBriefing = getUsedCarBriefingBanner(carProfile)

  return (
    <div className="home-weather-block">
      <section className={`card home-weather-card home-weather-card--${weatherInfo.theme}`}>
        <div className="home-weather-main">
          <div className="home-weather-info">
            <p className="home-weather-label">오늘의 날씨</p>
            <div className="home-weather-temp-row">
              <strong className="home-weather-temp">{currentTemperature}°</strong>
              <span className="home-weather-condition">{weatherInfo.label}</span>
            </div>
            <p className="home-weather-summary muted">{weatherInfo.summary.trim()}</p>
          </div>
          <span className="home-weather-icon" aria-hidden="true">
            {weatherInfo.icon}
          </span>
        </div>
      </section>

      <div className="home-weather-banners">
        {showColdWaveBanner && (
          <div className="home-coldwave-banner" role="status">
            <p className="home-coldwave-banner-text">{getColdWaveBannerMessage()}</p>
          </div>
        )}

        <div className="home-usedcar-briefing-banner" role="status">
          <p className="home-usedcar-briefing-title">{usedCarBriefing.title}</p>
          <p className="home-usedcar-briefing-body">{usedCarBriefing.body}</p>
          <ul className="home-usedcar-briefing-checklist">
            {usedCarBriefing.checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
