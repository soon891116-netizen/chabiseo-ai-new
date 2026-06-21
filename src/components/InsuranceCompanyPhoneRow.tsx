import type { InsuranceCompanyInfo } from '../data/insuranceCompanies'
import { toTelHref } from '../data/insuranceCompanies'
import { getEmergencyKeypad } from '../utils/emergencyHelp'
import { isUserInsuranceCompany } from '../utils/insuranceConnect'
import { useCopyPhoneNumber } from '../hooks/useCopyPhoneNumber'

interface InsuranceCompanyPhoneRowProps {
  company: InsuranceCompanyInfo
  userCompany?: string
}

export default function InsuranceCompanyPhoneRow({ company, userCompany }: InsuranceCompanyPhoneRowProps) {
  const highlighted = isUserInsuranceCompany(company.name, userCompany)
  const { getLongPressHandlers } = useCopyPhoneNumber()

  return (
    <li className={`emergency-help-company-item ${highlighted ? 'mine' : ''}`}>
      <div className="emergency-help-company-main">
        <strong>{company.name}</strong>
        {highlighted && <span className="emergency-help-mine-tag">내 보험사</span>}
      </div>

      <a
        className="emergency-help-company-phone"
        href={toTelHref(company.phone)}
        {...getLongPressHandlers(company.phone)}
      >
        {company.phone}
      </a>

      <span className="emergency-help-company-ivr">
        사고 {getEmergencyKeypad('accident')}번 / 고장 {getEmergencyKeypad('breakdown')}번
      </span>
    </li>
  )
}
