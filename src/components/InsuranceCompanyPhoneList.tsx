import { useMemo, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { InsuranceCompanyInfo } from '../data/insuranceCompanies'
import { filterInsuranceCompanies } from '../utils/insuranceConnect'
import InsuranceCompanyPhoneRow from './InsuranceCompanyPhoneRow'
import InsuranceCompanySearchField from './InsuranceCompanySearchField'

interface InsuranceCompanyPhoneListProps {
  companies: InsuranceCompanyInfo[]
  userCompany?: string
  className?: string
}

export default function InsuranceCompanyPhoneList({
  companies,
  userCompany,
  className = '',
}: InsuranceCompanyPhoneListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showList, setShowList] = useState(false)

  const filteredCompanies = useMemo(
    () => filterInsuranceCompanies(companies, searchQuery),
    [companies, searchQuery],
  )

  const hasSearchQuery = searchQuery.trim().length > 0
  const listVisible = showList || hasSearchQuery

  return (
    <div className={`insurance-company-phone-list ${className}`.trim()}>
      <InsuranceCompanySearchField
        value={searchQuery}
        onChange={setSearchQuery}
        onFocus={() => setShowList(true)}
      />

      <div className="emergency-help-others">
        <button
          className={`emergency-help-toggle ${listVisible ? 'open' : ''}`}
          onClick={() => setShowList((prev) => !prev)}
          type="button"
          aria-expanded={listVisible}
        >
          <span>다른 보험사 번호 확인하기</span>
          <ChevronDown
            className="emergency-help-toggle-chevron"
            size={16}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        {listVisible && (
          filteredCompanies.length > 0 ? (
            <ul className="emergency-help-company-list">
              {filteredCompanies.map((company) => (
                <InsuranceCompanyPhoneRow
                  key={company.name}
                  company={company}
                  userCompany={userCompany}
                />
              ))}
            </ul>
          ) : (
            <p className="insurance-company-search-empty muted small">검색 결과가 없어요.</p>
          )
        )}
      </div>
    </div>
  )
}
