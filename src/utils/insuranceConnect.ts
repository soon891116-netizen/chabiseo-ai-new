import type { Car } from '../types'
import {
  INSURANCE_COMPANY_LIST,
  getInsuranceCompanyInfo,
  getInsurancePhone,
  type InsuranceCompanyInfo,
} from '../data/insuranceCompanies'

function normalizeCompanyName(name: string) {
  return name.replace(/\s+/g, '').toLowerCase()
}

export function isUserInsuranceCompany(companyName: string, userCompany?: string) {
  if (!userCompany) return false
  return normalizeCompanyName(companyName) === normalizeCompanyName(userCompany)
}

export function resolveInsuranceConnectContext(car: Car | null) {
  const userCompany = car?.insuranceCompany?.trim()
  const userPhone =
    car?.insuranceCompanyPhone ??
    (userCompany ? getInsurancePhone(userCompany) : null) ??
    null
  const userCompanyInfo = userCompany ? getInsuranceCompanyInfo(userCompany) : null
  const displayCompany = userCompanyInfo?.name ?? userCompany ?? null

  const sortedCompanies = sortInsuranceCompanies(INSURANCE_COMPANY_LIST, userCompany)

  return {
    userCompany,
    userPhone,
    displayCompany,
    sortedCompanies,
  }
}

export function sortInsuranceCompanies(
  companies: InsuranceCompanyInfo[],
  userCompany?: string,
): InsuranceCompanyInfo[] {
  return [...companies].sort((a, b) => {
    if (userCompany && isUserInsuranceCompany(a.name, userCompany)) return -1
    if (userCompany && isUserInsuranceCompany(b.name, userCompany)) return 1
    return a.name.localeCompare(b.name, 'ko')
  })
}

export function filterInsuranceCompanies(
  companies: InsuranceCompanyInfo[],
  query: string,
): InsuranceCompanyInfo[] {
  const normalizedQuery = normalizeCompanyName(query.trim())
  if (!normalizedQuery) return companies

  return companies.filter((company) => normalizeCompanyName(company.name).includes(normalizedQuery))
}

export { INSURANCE_COMPANY_LIST }
