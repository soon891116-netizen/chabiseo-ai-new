import type { Car } from '../types'
import { getRecommendedPlans } from '../data/insurancePlans'
import { formatMileage } from '../utils/formatNumber'
import { formatCurrency } from '../utils/maintenance'

interface InsurancePageProps {
  car: Car | null
}

export default function InsurancePage({ car }: InsurancePageProps) {
  const plans = car ? getRecommendedPlans(car.year, car.mileage) : []

  return (
    <div className="page">
      <section className="card">
        <h2>🛡️ 보험 비교</h2>
        <p className="muted">
          내 차량의 연식·주행거리를 기준으로 사고·고장 대비 보험을 비교해 드려요.
        </p>
      </section>

      {!car ? (
        <section className="card empty-state">
          <p>🚗</p>
          <h3>차량 등록 후 맞춤 비교가 가능해요</h3>
          <p className="muted">MY 탭에서 차종, 모델명, 연식, 주행거리를 입력해 주세요.</p>
        </section>
      ) : (
        <>
          <section className="card car-summary compact">
            <div>
              <strong>{car.vehicleType} · {car.model}</strong>
              <p className="muted">
                {car.year}년식 · {formatMileage(car.mileage)} · 보유{' '}
                {new Date().getFullYear() - car.year}년
              </p>
            </div>
          </section>

          {plans.map((plan, index) => (
            <section key={plan.id} className={`card insurance-card ${index === 0 ? 'recommended' : ''}`}>
              {index === 0 && <span className="rec-badge">추천</span>}
              <div className="insurance-header">
                <div>
                  <h3>{plan.name}</h3>
                  <p className="muted">{plan.company}</p>
                </div>
                <div className="premium">
                  <strong>{formatCurrency(plan.monthlyPremium)}</strong>
                  <span className="muted">/월</span>
                </div>
              </div>

              <div className="coverage-block">
                <div>
                  <h4>🚗 사고 보장</h4>
                  <p>{plan.accidentCoverage}</p>
                </div>
                <div>
                  <h4>🔧 고장·긴급출동</h4>
                  <p>{plan.breakdownCoverage}</p>
                </div>
              </div>

              <p className="highlight-text">✨ {plan.highlight}</p>

              <button className="btn primary full" type="button">
                상담 신청하기 (데모)
              </button>
            </section>
          ))}

          <section className="card tip-card">
            <h3>💡 보험 선택 팁</h3>
            <ul>
              <li>차량 연식 10년 이상이면 고장·긴급출동 보장이 있는 상품을 추천해요.</li>
              <li>출퇴근 거리가 길면 자차 보장을 검토해 보세요.</li>
              <li>실제 가입 전 보험사 견적을 2~3곳 비교해 보세요.</li>
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
