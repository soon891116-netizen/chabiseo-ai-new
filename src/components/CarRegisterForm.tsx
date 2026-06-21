import { useRef, useState } from 'react'
import type { Car, InsuranceType, PhotoPan } from '../types'
import { DEFAULT_EMERGENCY_SERVICE_LIMIT, INSURANCE_TYPE_LABELS } from '../types'
import { formatEmergencyServiceSummary } from '../utils/emergencyService'
import { VEHICLE_TYPES } from '../data/modelBenchmarks'
import { INSURANCE_COMPANIES, getInsurancePhone } from '../data/insuranceCompanies'
import InsurancePhoneLink from './InsurancePhoneLink'
import { extractDashboardMileage } from '../services/dashboardMileage'
import { compressImageDataUrl, cropVisiblePhotoArea } from '../utils/imageCompress'
import DraggablePhotoPreview from './DraggablePhotoPreview'
import { formatMileage } from '../utils/formatNumber'

const DEFAULT_PHOTO_PAN: PhotoPan = { x: 0.5, y: 0.5 }

interface CarRegisterFormProps {
  car: Car | null
  onSave: (car: Car) => void
  onCancel?: () => void
  submitLabel?: string
}

export default function CarRegisterForm({
  car,
  onSave,
  onCancel,
  submitLabel,
}: CarRegisterFormProps) {
  const [vehicleType, setVehicleType] = useState(car?.vehicleType ?? '세단')
  const [model, setModel] = useState(car?.model ?? '')
  const [year, setYear] = useState(car?.year?.toString() ?? '')
  const [mileage, setMileage] = useState(car?.mileage?.toString() ?? '')
  const [mileageAutoFilled, setMileageAutoFilled] = useState(false)
  const [scanNote, setScanNote] = useState('')
  const [scanning, setScanning] = useState(false)
  const [dashboardPhoto, setDashboardPhoto] = useState(car?.dashboardPhoto ?? '')
  const [dashboardPhotoPan, setDashboardPhotoPan] = useState<PhotoPan>(
    car?.dashboardPhotoPan ?? DEFAULT_PHOTO_PAN,
  )
  const [insuranceCompany, setInsuranceCompany] = useState(car?.insuranceCompany ?? '')
  const [insuranceType, setInsuranceType] = useState<InsuranceType>(
    car?.insuranceType ?? 'family',
  )
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState(
    car?.insurancePolicyNumber ?? '',
  )
  const [emergencyServiceUsed, setEmergencyServiceUsed] = useState(
    car?.emergencyServiceUsed?.toString() ?? '0',
  )
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(
    car?.insuranceExpiryDate ?? '',
  )
  const [photoError, setPhotoError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const analyzeDashboardPhoto = async (dataUrl: string, useVisibleArea = false) => {
    setScanning(true)
    setScanNote('계기판 사진을 분석하고 있어요...')
    setPhotoError('')

    try {
      const target = useVisibleArea
        ? await cropVisiblePhotoArea(dataUrl, dashboardPhotoPan)
        : dataUrl
      const result = await extractDashboardMileage(target)

      if (result.mileage) {
        setMileage(String(result.mileage))
        setMileageAutoFilled(true)
        setScanNote(
          result.source === 'api'
            ? `주행거리 ${formatMileage(result.mileage)}을(를) 인식했어요.`
            : result.note,
        )
      } else {
        setMileageAutoFilled(false)
        setScanNote(result.note)
      }
    } catch {
      setMileageAutoFilled(false)
      setScanNote('분석에 실패했어요. 주행거리를 직접 입력해 주세요.')
    } finally {
      setScanning(false)
    }
  }

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPhotoError('이미지 파일만 업로드할 수 있어요.')
      return
    }

    setPhotoError('')
    setScanNote('사진을 불러오는 중...')

    try {
      const reader = new FileReader()
      const dataUrl = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(new Error('read'))
        reader.readAsDataURL(file)
      })

      const compressed = await compressImageDataUrl(dataUrl)
      setDashboardPhoto(compressed)
      setDashboardPhotoPan(DEFAULT_PHOTO_PAN)
      await analyzeDashboardPhoto(compressed)
    } catch {
      setPhotoError('사진을 불러오지 못했어요. 다시 시도해 주세요.')
      setScanNote('')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const removePhoto = () => {
    setDashboardPhoto('')
    setDashboardPhotoPan(DEFAULT_PHOTO_PAN)
    setScanNote('')
    setMileageAutoFilled(false)
    setPhotoError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleMileageChange = (value: string) => {
    setMileage(value)
    setMileageAutoFilled(false)
  }

  const adjustEmergencyUsed = (delta: number) => {
    setEmergencyServiceUsed((prev) => {
      const current = Number(prev) || 0
      const next = Math.min(
        DEFAULT_EMERGENCY_SERVICE_LIMIT,
        Math.max(0, current + delta),
      )
      return String(next)
    })
  }

  const matchedInsurancePhone = getInsurancePhone(insuranceCompany)
  const emergencyPreview = formatEmergencyServiceSummary({
    emergencyServiceLimit: DEFAULT_EMERGENCY_SERVICE_LIMIT,
    emergencyServiceUsed: Number(emergencyServiceUsed) || 0,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!model.trim() || !year || !mileage) return

    const trimmedCompany = insuranceCompany.trim()
    const trimmedPolicyNumber = insurancePolicyNumber.trim()
    const parsedEmergencyUsed = Math.min(
      DEFAULT_EMERGENCY_SERVICE_LIMIT,
      Math.max(0, Number(emergencyServiceUsed) || 0),
    )

    onSave({
      id: car?.id ?? crypto.randomUUID(),
      vehicleType,
      model: model.trim(),
      year: Number(year),
      mileage: Number(mileage),
      registeredAt: car?.registeredAt ?? new Date().toISOString(),
      dashboardPhoto: dashboardPhoto || undefined,
      dashboardPhotoPan: dashboardPhoto ? dashboardPhotoPan : undefined,
      insuranceCompany: trimmedCompany || undefined,
      insuranceCompanyPhone: trimmedCompany
        ? getInsurancePhone(trimmedCompany) ?? car?.insuranceCompanyPhone
        : undefined,
      insuranceType: trimmedCompany ? insuranceType : undefined,
      insurancePolicyNumber: trimmedPolicyNumber || undefined,
      insuranceExpiryDate: insuranceExpiryDate || undefined,
      emergencyServiceLimit: trimmedCompany ? DEFAULT_EMERGENCY_SERVICE_LIMIT : undefined,
      emergencyServiceUsed: trimmedCompany ? parsedEmergencyUsed : undefined,
    })
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="photo-upload">
        <span className="field-label">계기판 사진</span>
        <p className="muted small">사진을 올리면 주행거리가 자동으로 입력돼요.</p>

        {dashboardPhoto ? (
          <div className="photo-preview-wrap">
            <div className="photo-editor-wrap">
              <DraggablePhotoPreview
                src={dashboardPhoto}
                alt="계기판"
                pan={dashboardPhotoPan}
                onPanChange={setDashboardPhotoPan}
                hint="사진을 드래그해서 주행거리가 보이게 맞춰주세요"
              />
              <button
                className="photo-camera-btn"
                disabled={scanning}
                onClick={() => fileRef.current?.click()}
                type="button"
                aria-label="계기판 사진 변경"
              >
                📷
              </button>
            </div>
            <p className="photo-editor-guide muted small">
              📷 아이콘을 누르면 사진 변경 · 드래그로 위치 맞추기 · 주행거리 자동 인식
            </p>
            <div className="photo-actions">
              <button
                className="btn secondary sm"
                disabled={scanning}
                onClick={() => analyzeDashboardPhoto(dashboardPhoto, true)}
                type="button"
              >
                다시 인식
              </button>
              <button
                className="btn secondary sm"
                disabled={scanning}
                onClick={() => fileRef.current?.click()}
                type="button"
              >
                사진 변경
              </button>
              <button
                className="btn ghost sm danger-text"
                disabled={scanning}
                onClick={removePhoto}
                type="button"
              >
                삭제
              </button>
            </div>
          </div>
        ) : (
          <button
            className="photo-upload-btn"
            disabled={scanning}
            onClick={() => fileRef.current?.click()}
            type="button"
          >
            <span>📷</span>
            <span>{scanning ? '분석 중...' : '계기판 사진 올리기'}</span>
            <span className="muted small">주행거리 자동 인식</span>
          </button>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden-input"
          onChange={handlePhotoChange}
        />

        {scanning && (
          <div className="scan-status scanning">
            <span className="scan-spinner" aria-hidden="true" />
            <span>계기판을 읽고 있어요...</span>
          </div>
        )}
        {!scanning && scanNote && (
          <p className={`scan-status ${mileageAutoFilled ? 'success' : 'info'}`}>{scanNote}</p>
        )}
        {photoError && <p className="error-text">{photoError}</p>}
      </div>

      <label>
        현재 주행거리 (km)
        <input
          type="number"
          placeholder="예: 45000"
          min={0}
          value={mileage}
          onChange={(e) => handleMileageChange(e.target.value)}
          required
          className={mileageAutoFilled ? 'input-highlight' : ''}
        />
        {mileageAutoFilled && (
          <span className="field-badge">자동 인식됨 · 직접 수정 가능</span>
        )}
      </label>

      <label>
        차종
        <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)}>
          {VEHICLE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <label>
        모델명
        <input
          type="text"
          placeholder="예: 아반떼, 쏘렌토, 모닝"
          value={model}
          onChange={(e) => setModel(e.target.value)}
          required
        />
      </label>

      <label>
        연식
        <input
          type="number"
          placeholder="예: 2020"
          min={1990}
          max={new Date().getFullYear() + 1}
          value={year}
          onChange={(e) => setYear(e.target.value)}
          required
        />
      </label>

      <div className="form-section-divider">
        <span className="field-label">보험 정보</span>
        <span className="edit-mode-badge">편집 모드</span>
      </div>

      <label>
        가입 보험사
        <input
          type="text"
          list="insurance-companies"
          placeholder="예: 삼성화재, DB손해보험"
          value={insuranceCompany}
          onChange={(e) => setInsuranceCompany(e.target.value)}
        />
        <datalist id="insurance-companies">
          {INSURANCE_COMPANIES.map((company) => (
            <option key={company} value={company} />
          ))}
        </datalist>
        {matchedInsurancePhone && (
          <div className="insurance-phone-preview">
            <span className="muted small">응급 사고접수</span>
            <InsurancePhoneLink phone={matchedInsurancePhone} compact />
          </div>
        )}
      </label>

      <div className="field-group">
        <span className="field-label">보험 종류</span>
        <div className="action-toggle">
          {(Object.keys(INSURANCE_TYPE_LABELS) as InsuranceType[]).map((type) => (
            <button
              key={type}
              className={`action-btn ${insuranceType === type ? 'active' : ''}`}
              onClick={() => setInsuranceType(type)}
              type="button"
            >
              {INSURANCE_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>

      <label>
        증권 번호
        <input
          type="text"
          placeholder="예: 1234567890123"
          value={insurancePolicyNumber}
          onChange={(e) => setInsurancePolicyNumber(e.target.value)}
        />
      </label>

      <div className="field-group emergency-edit-group">
        <div className="emergency-edit-header">
          <span className="field-label">긴급출동 무료</span>
          <span className="muted small">+ / − 로 사용 횟수 조절</span>
        </div>
        <div className="emergency-stepper">
          <button
            className="stepper-btn"
            disabled={emergencyPreview.used <= 0}
            onClick={() => adjustEmergencyUsed(-1)}
            type="button"
            aria-label="사용 횟수 1회 감소"
          >
            −
          </button>
          <div className="emergency-stepper-value">
            <strong>{emergencyPreview.used}회 사용</strong>
            <span className="muted small">
              {DEFAULT_EMERGENCY_SERVICE_LIMIT}회 중 · 잔여 {emergencyPreview.remaining}회
            </span>
          </div>
          <button
            className="stepper-btn"
            disabled={emergencyPreview.used >= DEFAULT_EMERGENCY_SERVICE_LIMIT}
            onClick={() => adjustEmergencyUsed(1)}
            type="button"
            aria-label="사용 횟수 1회 증가"
          >
            +
          </button>
        </div>
      </div>

      <label>
        보험 만료일
        <input
          type="date"
          value={insuranceExpiryDate}
          onChange={(e) => setInsuranceExpiryDate(e.target.value)}
        />
      </label>

      <div className="form-actions">
        {onCancel && (
          <button className="btn ghost full" onClick={onCancel} type="button">
            취소
          </button>
        )}
        <button className="btn primary full" type="submit" disabled={scanning}>
          {submitLabel ?? (car ? '정보 수정하기' : '등록하기')}
        </button>
      </div>
    </form>
  )
}
