export interface InsuranceCompanyInfo {
  name: string
  phone: string
}

export const INSURANCE_COMPANY_LIST: InsuranceCompanyInfo[] = [
  { name: '삼성화재', phone: '1588-5114' },
  { name: 'DB손해보험', phone: '1588-0100' },
  { name: '현대해상', phone: '1588-5656' },
  { name: 'KB손해보험', phone: '1544-0114' },
  { name: '메리츠화재', phone: '1566-6400' },
  { name: '한화손해보험', phone: '1566-8000' },
  { name: 'AXA손해보험', phone: '1566-1566' },
  { name: '흥국화재', phone: '1688-0070' },
  { name: '롯데손해보험', phone: '1588-3344' },
  { name: 'MG손해보험', phone: '1588-5959' },
  { name: 'NH농협손해보험', phone: '1644-9000' },
  { name: 'AIG손해보험', phone: '1544-2792' },
  { name: '하나손해보험', phone: '1566-3000' },
  { name: '캐롯손해보험', phone: '1566-0300' },
]

export const INSURANCE_COMPANIES = INSURANCE_COMPANY_LIST.map((item) => item.name)

function normalizeCompanyName(name: string) {
  return name.replace(/\s+/g, '').toLowerCase()
}

export function getInsuranceCompanyInfo(companyName: string): InsuranceCompanyInfo | null {
  const normalized = normalizeCompanyName(companyName)
  if (!normalized) return null

  const exact = INSURANCE_COMPANY_LIST.find(
    (item) => normalizeCompanyName(item.name) === normalized,
  )
  if (exact) return exact

  return (
    INSURANCE_COMPANY_LIST.find((item) => {
      const itemName = normalizeCompanyName(item.name)
      return itemName.includes(normalized) || normalized.includes(itemName)
    }) ?? null
  )
}

export function getInsurancePhone(companyName: string): string | null {
  return getInsuranceCompanyInfo(companyName)?.phone ?? null
}

export function toTelHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}
