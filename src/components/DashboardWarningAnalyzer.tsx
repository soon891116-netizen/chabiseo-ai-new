import { useMemo, useRef, useState } from 'react'
import type { Car, MyGarageCar } from '../types'
import { getInsurancePhone, toTelHref } from '../data/insuranceCompanies'
import { WARNING_LIGHT_VISUALS } from '../data/warningLightVisuals'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { formatMileage } from '../utils/formatNumber'
import { formatGarageVehicleContextLabel } from '../utils/garageCars'
import { garageCarToInsuranceCar } from '../utils/garageInsurance'
import {
  ANALYSIS_LOADING_MS,
  EXAMPLE_DASHBOARD_PHOTO,
  SIMULATION_DIAGNOSIS,
} from '../utils/dashboardSimulation'

interface DashboardWarningAnalyzerProps {
  car: Car | null
  selectedGarageCar?: MyGarageCar | null
  onNavigateMy?: () => void
  onNavigateAlerts?: () => void
}

export default function DashboardWarningAnalyzer({
  car,
  selectedGarageCar = null,
  onNavigateMy,
  onNavigateAlerts,
}: DashboardWarningAnalyzerProps) {
  const [photo, setPhoto] = useState('')
  const [photoError, setPhotoError] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [resultKey, setResultKey] = useState(0)
  const galleryInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  useBodyScrollLock(isAnalyzing)

  const analysisCar = useMemo(() => {
    if (selectedGarageCar) return garageCarToInsuranceCar(selectedGarageCar)
    return car
  }, [selectedGarageCar, car])

  const vehicleContextLabel = useMemo(() => {
    if (selectedGarageCar) return formatGarageVehicleContextLabel(selectedGarageCar)
    if (car) {
      return `${car.vehicleType} · ${car.model} · ${car.year}년식 · ${formatMileage(car.mileage)}`
    }
    return null
  }, [selectedGarageCar, car])

  const visual = WARNING_LIGHT_VISUALS.engine

  const startSimulation = (imageUrl: string) => {
    setPhoto(imageUrl)
    setShowResult(false)
    setPhotoError('')
    setIsAnalyzing(true)

    window.setTimeout(() => {
      setIsAnalyzing(false)
      setShowResult(true)
      setResultKey((key) => key + 1)
    }, ANALYSIS_LOADING_MS)
  }

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPhotoError('이미지 파일만 업로드할 수 있어요.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => startSimulation(reader.result as string)
    reader.onerror = () => setPhotoError('사진을 불러오지 못했어요.')
    reader.readAsDataURL(file)

    e.target.value = ''
  }

  const openGalleryPicker = () => galleryInputRef.current?.click()
  const openCameraPicker = () => cameraInputRef.current?.click()

  if (!analysisCar) {
    return (
      <section className="card empty-state">
        <p>🚗</p>
        <h3>차량 등록이 필요해요</h3>
        <p className="muted">차종·연식별 정확한 진단을 위해 MY에서 차량을 등록해 주세요.</p>
        {onNavigateMy && (
          <button className="btn primary" onClick={onNavigateMy} type="button">
            MY에서 등록하기
          </button>
        )}
      </section>
    )
  }

  const insurancePhone =
    analysisCar.insuranceCompanyPhone ??
    (analysisCar.insuranceCompany ? getInsurancePhone(analysisCar.insuranceCompany) : null)

  return (
    <>
      {isAnalyzing && (
        <div className="ai-scan-overlay" aria-live="polite" aria-busy="true" aria-label="분석 중">
          <div className="ai-scan-modal">
            <span className="ai-scan-spinner" aria-hidden="true" />
          </div>
        </div>
      )}

      <section className="card analyzer-upload ai-upload-card">
        <h3>📷 계기판 경고등 AI 진단</h3>
        {vehicleContextLabel && (
          <p className="muted small ai-upload-vehicle-context font-numeric">{vehicleContextLabel}</p>
        )}
        <p className="card-desc muted">
          사진을 올리거나 카메라로 찍으면, 켜진 경고등을 AI가 그림으로 맞춰 진단해요.
        </p>

        {photo ? (
          <div className="photo-preview-wrap">
            <img src={photo} alt="계기판" className="dashboard-photo" />
            <div className="photo-actions">
              <button className="btn secondary sm" onClick={openGalleryPicker} type="button">
                📷 다시 올리기
              </button>
            </div>
          </div>
        ) : (
          <div className="ai-upload-actions">
            <div className="ai-upload-split">
              <button
                type="button"
                className="ai-upload-split-btn is-gallery"
                onClick={openGalleryPicker}
              >
                <span className="ai-upload-split-icon" aria-hidden="true">
                  🖼️
                </span>
                <span className="ai-upload-split-title">갤러리 선택</span>
                <span className="ai-upload-split-sub">사진 보관함에서 찾기</span>
              </button>
              <button
                type="button"
                className="ai-upload-split-btn is-camera"
                onClick={openCameraPicker}
              >
                <span className="ai-upload-split-icon" aria-hidden="true">
                  📷
                </span>
                <span className="ai-upload-split-title">카메라 촬영</span>
                <span className="ai-upload-split-sub">지금 바로 사진 찍기</span>
              </button>
            </div>
            <button
              className="sample-chip ai-example-photo-btn"
              onClick={() => startSimulation(EXAMPLE_DASHBOARD_PHOTO)}
              type="button"
            >
              ✨ 예시 사진으로 체험하기
            </button>
          </div>
        )}

        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden-input"
          onChange={handlePhoto}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden-input"
          onChange={handlePhoto}
        />
        {photoError && <p className="error-text">{photoError}</p>}
      </section>

      {showResult && (
        <section key={resultKey} className="card ai-diagnosis-result">
          <h3 className="ai-diagnosis-result-title">차비서의 AI 진단 결과 💡</h3>
          <p className="muted small">업로드하신 계기판 사진을 분석했어요.</p>

          <div className="ai-diagnosis-match">
            <div
              className={`dashboard-symbol ${visual?.dashboardShape ?? 'engine'}`}
              style={{ '--symbol-color': '#f5a623' } as React.CSSProperties}
            >
              <span>{SIMULATION_DIAGNOSIS.icon}</span>
            </div>
            <div className="ai-diagnosis-match-text">
              <span className="ai-diagnosis-match-label">AI 매칭 결과</span>
              <strong>{SIMULATION_DIAGNOSIS.lightName}</strong>
            </div>
          </div>

          <p className="ai-result-body ai-diagnosis-friendly">{SIMULATION_DIAGNOSIS.friendlyMessage}</p>

          <div className="ai-result-section">
            <span className="ai-result-label">무슨 뜻인가요?</span>
            <p className="ai-result-body">{SIMULATION_DIAGNOSIS.meaning}</p>
          </div>

          <div className="ai-result-section advice">
            <span className="ai-result-label">어떻게 하면 좋을까요?</span>
            <p className="ai-result-body">{SIMULATION_DIAGNOSIS.action}</p>
          </div>

          <div className="ai-diagnosis-actions">
            {insurancePhone ? (
              <a className="btn primary full ai-emergency-call-btn" href={toTelHref(insurancePhone)}>
                긴급출동 전화하기 📞
                <span className="ai-emergency-phone">{insurancePhone}</span>
              </a>
            ) : (
              <button className="btn secondary full" onClick={onNavigateMy} type="button">
                MY에서 보험사 등록하기
              </button>
            )}
            <button
              className="btn secondary full"
              onClick={() => onNavigateAlerts?.()}
              type="button"
            >
              🔧 정비 기록 확인하기
            </button>
          </div>
        </section>
      )}
    </>
  )
}
