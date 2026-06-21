import type { Car } from '../types'
import { toTelHref } from '../data/insuranceCompanies'
import { resolveInsuranceConnectContext } from '../utils/insuranceConnect'
import InsuranceCompanyPhoneList from './InsuranceCompanyPhoneList'
import EvFlatbedTowWarningCard from './EvFlatbedTowWarningCard'
import { useCopyPhoneNumber } from '../hooks/useCopyPhoneNumber'

interface InsurancePhoneConnectSectionProps {
  car: Car | null
  onNavigateMy: () => void
  primaryLabel?: string
  showPrimaryButton?: boolean
  showEvTowWarning?: boolean
  className?: string
}

export default function InsurancePhoneConnectSection({
  car,
  onNavigateMy,
  primaryLabel = '보험사 전화 연결',
  showPrimaryButton = true,
  showEvTowWarning = false,
  className = '',
}: InsurancePhoneConnectSectionProps) {
  const { userCompany, userPhone, displayCompany, sortedCompanies } = resolveInsuranceConnectContext(car)
  const { getLongPressHandlers } = useCopyPhoneNumber()

  return (
    <section className={`insurance-phone-connect ${className}`.trim()}>
      {showEvTowWarning && <EvFlatbedTowWarningCard />}

      {showPrimaryButton &&
        (displayCompany && userPhone ? (
          <a className="btn primary full emergency-help-call-btn" href={toTelHref(userPhone)}>
            <span className="insurance-phone-call-label">📞 {primaryLabel}</span>
            <span className="emergency-help-call-phone" {...getLongPressHandlers(userPhone)}>
              {userPhone}
            </span>
          </a>
        ) : (
          <>
            <p className="insurance-phone-connect-message muted small">
              MY에서 보험사를 등록하면
              <br />
              내 보험사 긴급출동으로 바로 연결해 드릴게요. 💕
            </p>
            <button className="btn secondary full" onClick={onNavigateMy} type="button">
              MY에서 보험사 등록하기
            </button>
          </>
        ))}

      <InsuranceCompanyPhoneList companies={sortedCompanies} userCompany={userCompany} />
    </section>
  )
}
