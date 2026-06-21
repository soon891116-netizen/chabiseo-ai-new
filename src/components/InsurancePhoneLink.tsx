import { toTelHref } from '../data/insuranceCompanies'

interface InsurancePhoneLinkProps {
  phone: string
  label?: string
  compact?: boolean
  fullWidth?: boolean
}

export default function InsurancePhoneLink({
  phone,
  label = '사고접수',
  compact = false,
  fullWidth = false,
}: InsurancePhoneLinkProps) {
  const telHref = toTelHref(phone)

  return (
    <a
      className={`insurance-call-btn ${compact ? 'compact' : ''} ${fullWidth ? 'full' : ''}`}
      href={telHref}
      aria-label={`${label} ${phone} 전화 걸기`}
    >
      <span className="insurance-call-btn-label">
        <span aria-hidden="true">📞</span> {label}
      </span>
      <strong className="insurance-call-btn-number">{phone}</strong>
    </a>
  )
}
