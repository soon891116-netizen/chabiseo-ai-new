import type { InsurancePlan } from '../types'

export const INSURANCE_PLANS: InsurancePlan[] = [
  {
    id: '1',
    company: '차비서손해보험',
    name: '안심 드라이브',
    monthlyPremium: 89000,
    accidentCoverage: '대인·대물 무한, 자기신체 1억',
    breakdownCoverage: '긴급출동 5회/년, 견인 50km',
    highlight: '여성 운전자 할인 15%',
  },
  {
    id: '2',
    company: '든든자동차보험',
    name: '케어플러스',
    monthlyPremium: 95000,
    accidentCoverage: '대인·대물 무한, 자차 80% 보장',
    breakdownCoverage: '긴급출동 무제한, 배터리·타이어 지원',
    highlight: '무사고 3년 시 20% 할인',
  },
  {
    id: '3',
    company: '스마트오토',
    name: '라이트 플랜',
    monthlyPremium: 72000,
    accidentCoverage: '대인·대물 기본, 자차 선택',
    breakdownCoverage: '긴급출동 3회/년',
    highlight: '가장 저렴한 기본형',
  },
  {
    id: '4',
    company: '프리미엄카',
    name: '올인원 케어',
    monthlyPremium: 118000,
    accidentCoverage: '대인·대물·자차·무보험차 상해',
    breakdownCoverage: '긴급출동·견인·대차·고장수리 지원',
    highlight: '고장·사고 모두 폭넓게 보장',
  },
]

export function getRecommendedPlans(carYear: number, mileage: number): InsurancePlan[] {
  const age = new Date().getFullYear() - carYear
  return [...INSURANCE_PLANS]
    .map((plan) => {
      let score = plan.monthlyPremium
      if (age >= 10 || mileage >= 100000) {
        if (plan.breakdownCoverage.includes('고장') || plan.breakdownCoverage.includes('무제한')) {
          score -= 10000
        }
      }
      if (age <= 3) {
        if (plan.accidentCoverage.includes('자차')) score -= 5000
      }
      return { plan, score }
    })
    .sort((a, b) => a.score - b.score)
    .map(({ plan }) => plan)
}
