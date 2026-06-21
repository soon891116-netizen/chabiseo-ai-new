import { useEffect, useState } from 'react'
import type { Car, MyGarageCar } from '../types'
import type { TranslationResult } from '../data/maintenanceTerms'
import {
  buildMaintenanceTranslationRequest,
  translateMaintenanceText,
} from '../data/maintenanceTerms'
import { matchHomeScreenGuidance, type HomeScreenGuidanceResult } from '../data/chabiseoAssistant'
import { formatMileage } from '../utils/formatNumber'
import {
  formatAiVehicleCostContext,
  getMaintenanceSampleTexts,
  getMaintenanceTranslatorPlaceholder,
} from '../utils/aiMaintenanceContext'
import DashboardWarningAnalyzer from '../components/DashboardWarningAnalyzer'

type AIMode = 'terms' | 'dashboard'

interface AIPageProps {
  car: Car | null
  selectedGarageCar: MyGarageCar | null
  initialMode?: AIMode
  onNavigateMy: () => void
  onNavigateAlerts: () => void
}

export default function AIPage({
  car,
  selectedGarageCar,
  initialMode = 'terms',
  onNavigateMy,
  onNavigateAlerts,
}: AIPageProps) {
  const [mode, setMode] = useState<AIMode>(initialMode)

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  return (
    <div className="page ai-page">
      <section className="card ai-header-card">
        <h2>🤖 AI진단</h2>
        <p className="muted">정비 용어 번역과 계기판 경고등 진단을 도와드려요.</p>
        <div className="ai-mode-tabs">
          <button
            type="button"
            className={`ai-mode-tab ${mode === 'terms' ? 'active' : ''}`}
            onClick={() => setMode('terms')}
          >
            정비 용어
          </button>
          <button
            type="button"
            className={`ai-mode-tab ${mode === 'dashboard' ? 'active' : ''}`}
            onClick={() => setMode('dashboard')}
          >
            경고등 진단
          </button>
        </div>
      </section>

      {mode === 'terms' ? (
        <div key="terms" className="ai-panel">
          <TermsTranslation
            selectedGarageCar={selectedGarageCar}
            onNavigateAlerts={onNavigateAlerts}
          />
        </div>
      ) : (
        <div key="dashboard" className="ai-panel">
          <DashboardDiagnosisPanel
            car={car}
            selectedGarageCar={selectedGarageCar}
            onNavigateMy={onNavigateMy}
            onNavigateAlerts={onNavigateAlerts}
          />
        </div>
      )}
    </div>
  )
}

function TermsTranslation({
  selectedGarageCar,
  onNavigateAlerts,
}: {
  selectedGarageCar: MyGarageCar | null
  onNavigateAlerts: () => void
}) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<TranslationResult | null>(null)
  const [guidance, setGuidance] = useState<HomeScreenGuidanceResult | null>(null)
  const [resultKey, setResultKey] = useState(0)

  const fuelType = selectedGarageCar?.fuelType
  const sampleTexts = getMaintenanceSampleTexts(fuelType)
  const translatorPlaceholder = getMaintenanceTranslatorPlaceholder(fuelType)
  const vehicleCostContext = formatAiVehicleCostContext(selectedGarageCar)

  const translationContext = {
    vehicleBrand: selectedGarageCar?.brand,
    vehicleModel: selectedGarageCar?.model,
    fuelType,
  }

  const currentMileage = selectedGarageCar?.currentMileage

  const handleTranslate = () => {
    if (!input.trim()) return
    const homeGuidance = matchHomeScreenGuidance(input)
    if (homeGuidance) {
      setGuidance(homeGuidance)
      setResult(null)
      setResultKey((key) => key + 1)
      return
    }
    setGuidance(null)
    void buildMaintenanceTranslationRequest(input, translationContext)
    setResult(translateMaintenanceText(input, translationContext))
    setResultKey((key) => key + 1)
  }

  const handleSampleClick = (text: string) => {
    setInput(text)
    setResult(null)
    setGuidance(null)
  }

  return (
    <>
      <section className="card">
        <h3>💬 정비 용어 AI 번역</h3>
        <p className="card-desc muted">정비소에서 들은 어려운 말을 쉬운 말로 바꿔드릴게요.</p>
        {vehicleCostContext && (
          <p className="ai-vehicle-context muted small">{vehicleCostContext}</p>
        )}
        <textarea
          className="translator-input"
          placeholder={translatorPlaceholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn primary full" onClick={handleTranslate} type="button">
          차비서에게 물어보기
        </button>
      </section>

      <section className="card">
        <h3>📌 정비 용어 예시</h3>
        <p className="card-desc muted">예시를 누르면 위 입력창에 자동으로 들어가요.</p>
        <div className="sample-list">
          {sampleTexts.map((text) => (
            <button
              key={text}
              className={`sample-chip ${input === text ? 'active' : ''}`}
              onClick={() => handleSampleClick(text)}
              type="button"
            >
              {text}
            </button>
          ))}
        </div>
      </section>

      {guidance && (
        <section key={`guidance-${resultKey}`} className="card ai-result-card ai-guidance-card">
          <h3 className="ai-result-title">차비서 안내 💡</h3>
          <p className="ai-result-original muted small">{guidance.title}</p>
          <div className="ai-result-section advice">
            <p className="ai-result-body">{guidance.message}</p>
          </div>
          <div className="ai-result-section">
            <span className="ai-result-label">바로 실천 팁</span>
            <p className="ai-result-body">{guidance.actionTip}</p>
          </div>
        </section>
      )}

      {result && (
        <>
          <section key={resultKey} className="card ai-result-card">
            <h3 className="ai-result-title">차비서의 쉬운 말 풀이 💡</h3>
            <p className="ai-result-original muted small">입력: {result.original}</p>

            <div className="ai-result-section">
              <span className="ai-result-label">어려운 말 뜻</span>
              <div className="ai-result-term-row">
                <p className="ai-result-term">{result.termName}</p>
                <span className={`ai-result-urgency-badge ${result.urgency}`}>
                  {result.urgency === 'high'
                    ? '🔴 긴급도 높음'
                    : result.urgency === 'medium'
                      ? '🟡 확인 필요'
                      : '🟢 여유 있음'}
                </span>
              </div>
              <p className="ai-result-body">{result.meaning}</p>

              <hr className="ai-result-divider" aria-hidden="true" />

              <span className="ai-result-label">💰 대략적인 정비 비용 (공임 포함)</span>
              {typeof currentMileage === 'number' && Number.isFinite(currentMileage) && (
                <p className="ai-result-cost-mileage-context">
                  (유저님의 현재 주행거리: {formatMileage(currentMileage)} 기준)
                </p>
              )}
              <div className="ai-result-cost-groups">
                <div
                  className={`ai-result-cost-group ${result.costBasis === 'domestic' ? 'is-highlight' : ''}`}
                >
                  <p className="ai-result-cost-group-title">국산차 기준</p>
                  <ul className="ai-result-cost-list">
                    {result.domesticCosts.map((line) => (
                      <li key={`domestic-${line}`}>{line}</li>
                    ))}
                  </ul>
                </div>
                <div
                  className={`ai-result-cost-group ${result.costBasis === 'import' ? 'is-highlight' : ''}`}
                >
                  <p className="ai-result-cost-group-title">수입차(외제차) 기준</p>
                  <ul className="ai-result-cost-list">
                    {result.importCosts.map((line) => (
                      <li key={`import-${line}`}>{line}</li>
                    ))}
                  </ul>
                </div>
                <p className="ai-result-cost-disclaimer">
                  * 정비소 환경 및 부품 종류(순정/대체품)에 따라 실제 견적은 상이할 수 있습니다.
                </p>
              </div>

              <div className="ai-result-scam-tip">
                <span className="ai-result-scam-tip-label">💡 차비서의 호갱 방지 팁</span>
                <p className="ai-result-body">{result.antiScamTip}</p>
              </div>
            </div>

            <div className="ai-result-section risk">
              <span className="ai-result-label ai-result-label-alert">🚨 미루면 생기는 안전 위험</span>
              <ul className="ai-result-safety-list">
                {result.safetyRisks.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </section>

          <section className="card ai-maintenance-link-card">
            <h3 className="ai-maintenance-link-title">🔧 정비 기록 바로 연동하기</h3>
            <p className="ai-maintenance-link-desc muted">
              내 차의 소모품 주기와 정비 받은 기록을 확인하러 가볼까요?
            </p>
            <button
              type="button"
              className="btn primary full ai-maintenance-link-btn"
              onClick={onNavigateAlerts}
            >
              정비 기록 확인하러 가기 ➡️
            </button>
          </section>
        </>
      )}
    </>
  )
}

function DashboardDiagnosisPanel({
  car,
  selectedGarageCar,
  onNavigateMy,
  onNavigateAlerts,
}: {
  car: Car | null
  selectedGarageCar: MyGarageCar | null
  onNavigateMy: () => void
  onNavigateAlerts: () => void
}) {
  return (
    <>
      <section className="card ai-dashboard-guide">
        <h3>💡 경고등 진단 가이드</h3>
        <ol className="ai-guide-steps">
          <li>
            <strong>계기판 사진 올리기</strong>
            <span>켜진 경고등이 선명하게 보이게 찍어주세요.</span>
          </li>
          <li>
            <strong>AI가 그림으로 맞춤 진단</strong>
            <span>엔진경고등, 수도꼭지(냉각수), 배터리 등 아이콘을 찾아드려요.</span>
          </li>
          <li>
            <strong>결과 확인 · 정비 기록</strong>
            <span>무슨 뜻인지, 어떻게 해야 하는지 쉽게 알려드려요.</span>
          </li>
        </ol>
        <div className="ai-guide-tips">
          <span className="ai-guide-tip-chip">
            <span className="ai-guide-tip-icon" aria-hidden="true">
              🌙
            </span>
            <span className="ai-guide-tip-text">어두울 땐 플래시 ON</span>
          </span>
          <span className="ai-guide-tip-chip">
            <span className="ai-guide-tip-icon" aria-hidden="true">
              📷
            </span>
            <span className="ai-guide-tip-text">경고등이 화면 중앙에 오게</span>
          </span>
          <span className="ai-guide-tip-chip">
            <span className="ai-guide-tip-icon" aria-hidden="true">
              🚗
            </span>
            <span className="ai-guide-tip-text">주행 중엔 안전한 곳에 정차 후 촬영</span>
          </span>
        </div>
      </section>

      <DashboardWarningAnalyzer
        car={car}
        selectedGarageCar={selectedGarageCar}
        onNavigateMy={onNavigateMy}
        onNavigateAlerts={onNavigateAlerts}
      />
    </>
  )
}
