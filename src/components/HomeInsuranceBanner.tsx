import type { Car } from '../types'
import { getInsurancePhone, toTelHref } from '../data/insuranceCompanies'
import { formatEmergencyServiceSummary } from '../utils/emergencyService'

interface HomeInsuranceBannerProps {
  car: Car
}

export default function HomeInsuranceBanner({ car }: HomeInsuranceBannerProps) {
  if (!car.insuranceCompany) return null

  const phone = car.insuranceCompanyPhone ?? getInsurancePhone(car.insuranceCompany)
  const emergency = formatEmergencyServiceSummary(car)

  const info = (
    <div className="home-insurance-info">
      <p className="card-label">🛡️ 가입 보험</p>
      <strong className="home-insurance-company">{car.insuranceCompany}</strong>
      <div className="home-insurance-policy-row">
        <span className="home-insurance-policy-label">증권번호</span>
        <span className={`home-insurance-policy ${car.insurancePolicyNumber ? 'filled' : 'empty'}`}>
          {car.insurancePolicyNumber || 'MY에서 입력해 주세요'}
        </span>
      </div>
      {phone && <span className="home-insurance-phone">{phone}</span>}
      <span className="home-insurance-emergency">
        긴급출동 무료 {emergency.remaining}회 남음
        <span className="muted small"> ({emergency.limit}회 중 {emergency.used}회 사용)</span>
      </span>
    </div>
  )

  if (phone) {
    return (
      <a className="card home-insurance-banner" href={toTelHref(phone)}>
        {info}
        <span className="home-insurance-call">
          <span className="home-insurance-call-icon" aria-hidden="true">
            📞
          </span>
          <span className="home-insurance-call-text">전화하기</span>
        </span>
      </a>
    )
  }

  return (
    <section className="card home-insurance-banner static">
      {info}
      <span className="muted small">MY에서 보험사를 다시 저장하면 전화번호가 표시돼요.</span>
    </section>
  )
}
