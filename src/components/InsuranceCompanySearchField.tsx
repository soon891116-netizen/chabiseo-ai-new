import { Search } from 'lucide-react'

interface InsuranceCompanySearchFieldProps {
  value: string
  onChange: (value: string) => void
  onFocus?: () => void
  id?: string
}

export default function InsuranceCompanySearchField({
  value,
  onChange,
  onFocus,
  id = 'insurance-company-search',
}: InsuranceCompanySearchFieldProps) {
  return (
    <label className="insurance-company-search" htmlFor={id}>
      <Search className="insurance-company-search-icon" size={18} strokeWidth={2} aria-hidden="true" />
      <input
        id={id}
        className="insurance-company-search-input"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onFocus={onFocus}
        placeholder="보험사 이름 검색"
        enterKeyHint="search"
        autoComplete="off"
        aria-label="보험사 이름 검색"
      />
    </label>
  )
}
