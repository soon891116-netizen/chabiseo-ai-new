import { useEffect, useRef, useState } from 'react'
import type { Car } from '../types'
import {
  getInsuranceCompanyInfo,
  toTelHref,
} from '../data/insuranceCompanies'
import { getEmergencyGuideMessage, type EmergencyHelpType } from '../utils/emergencyHelp'
import { resolveInsuranceConnectContext } from '../utils/insuranceConnect'
import InsurancePhoneConnectSection from './InsurancePhoneConnectSection'
import {
  BATTERY_EMERGENCY_DEFAULT_REMAINING,
  BATTERY_EMERGENCY_TOTAL,
  isInsuranceSmsLike,
  parseRemainingCountFromSms,
} from '../utils/batteryClipboard'
import OverlayHeader from './OverlayHeader'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock'
import { useCopyPhoneNumber } from '../hooks/useCopyPhoneNumber'

interface EmergencyHelpModalProps {
  open: boolean
  car: Car | null
  emergencyType: EmergencyHelpType
  emergencyLabel: string
  isEvVehicle?: boolean
  onClose: () => void
  onNavigateMy: () => void
  onUpdateCar?: (car: Car) => void
}

export default function EmergencyHelpModal({
  open,
  car,
  emergencyType,
  emergencyLabel,
  isEvVehicle = false,
  onClose,
  onNavigateMy,
  onUpdateCar,
}: EmergencyHelpModalProps) {
  const [showCameraGuide, setShowCameraGuide] = useState(false)
  const [clipboardText, setClipboardText] = useState('')
  const [showClipboardPrompt, setShowClipboardPrompt] = useState(false)
  const [batteryTotalLimit, setBatteryTotalLimit] = useState(BATTERY_EMERGENCY_TOTAL)
  const [batteryRemaining, setBatteryRemaining] = useState(BATTERY_EMERGENCY_DEFAULT_REMAINING)
  const [showManualEdit, setShowManualEdit] = useState(false)
  const [manualRemainingInput, setManualRemainingInput] = useState('')
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const isAccident = emergencyType === 'accident'
  const isTire = emergencyType === 'tire'
  const isBattery = emergencyType === 'battery'
  const isTow = emergencyType === 'tow'
  const modalModeClass = isAccident
    ? 'accident-mode'
    : isTire
      ? 'tire-mode'
      : isBattery
        ? 'battery-mode'
        : isTow
          ? 'tow-mode'
          : ''
  const cheatKeyMode = isAccident
    ? 'accident'
    : isTire
      ? 'tire'
      : isBattery
        ? 'battery'
        : isTow
          ? 'tow'
          : ''

  useEffect(() => {
    if (open) {
      setShowCameraGuide(false)
      setShowManualEdit(false)
    }
  }, [open, emergencyType, emergencyLabel])

  useEffect(() => {
    if (!open || emergencyType !== 'battery') return

    const totalLimit = BATTERY_EMERGENCY_TOTAL
    const hasStoredUsage =
      car?.emergencyServiceLimit != null || car?.emergencyServiceUsed != null
    const initialRemaining = hasStoredUsage
      ? Math.max(0, totalLimit - (car?.emergencyServiceUsed ?? 0))
      : BATTERY_EMERGENCY_DEFAULT_REMAINING

    setBatteryTotalLimit(totalLimit)
    setBatteryRemaining(initialRemaining)
    setManualRemainingInput(String(initialRemaining))
    setClipboardText('')
    setShowClipboardPrompt(false)

    let cancelled = false

    navigator.clipboard
      .readText()
      .then((text) => {
        if (cancelled) return
        setClipboardText(text)
        setShowClipboardPrompt(isInsuranceSmsLike(text))
      })
      .catch(() => {
        if (cancelled) return
        setClipboardText('')
        setShowClipboardPrompt(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, emergencyType, car])

  useBodyScrollLock(open)
  const { getLongPressHandlers } = useCopyPhoneNumber()

  if (!open) return null

  const { userCompany, userPhone, displayCompany: storedDisplayCompany } = resolveInsuranceConnectContext(car)
  const userCompanyInfo = userCompany ? getInsuranceCompanyInfo(userCompany) : null
  const displayCompany = userCompanyInfo?.name ?? storedDisplayCompany

  const handlePhotoCaptureClick = () => {
    setShowCameraGuide(true)
  }

  const handleConfirmPhotoCapture = () => {
    setShowCameraGuide(false)
    cameraInputRef.current?.click()
  }

  const handlePhotoChange = () => {
    setShowCameraGuide(false)
    if (cameraInputRef.current) {
      cameraInputRef.current.value = ''
    }
  }

  const renderAccidentActions = () => (
    <div className="emergency-help-accident-actions">
      {displayCompany && userPhone ? (
        <a
          className="emergency-help-accident-call-btn"
          href={toTelHref(userPhone)}
        >
          <span className="insurance-phone-call-label">📞 보험사 전화하기</span>
          <span className="emergency-help-call-phone" {...getLongPressHandlers(userPhone)}>
            {userPhone}
          </span>
        </a>
      ) : (
        <button
          className="emergency-help-accident-call-btn"
          onClick={onNavigateMy}
          type="button"
        >
          📞 보험사 전화하기
        </button>
      )}

      <button
        className="emergency-help-accident-photo-btn"
        onClick={handlePhotoCaptureClick}
        type="button"
      >
        📸 사고 현장 사진 촬영하기
      </button>

      <input
        ref={cameraInputRef}
        className="emergency-help-camera-input"
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoChange}
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  )

  const persistBatteryRemaining = (remaining: number) => {
    const clamped = Math.max(0, Math.min(remaining, batteryTotalLimit))
    setBatteryRemaining(clamped)
    setManualRemainingInput(String(clamped))

    if (car && onUpdateCar) {
      onUpdateCar({
        ...car,
        emergencyServiceLimit: batteryTotalLimit,
        emergencyServiceUsed: Math.max(0, batteryTotalLimit - clamped),
      })
    }
  }

  const handleClipboardUpdate = () => {
    const parsed = parseRemainingCountFromSms(clipboardText)
    if (parsed === null) return
    persistBatteryRemaining(parsed)
    setShowClipboardPrompt(false)
  }

  const handleManualSave = () => {
    const parsed = Number(manualRemainingInput)
    if (Number.isNaN(parsed)) return
    persistBatteryRemaining(parsed)
    setShowManualEdit(false)
  }

  const renderBatteryRemainingPanel = () => (
    <div className="emergency-help-battery-count">
      <div className="emergency-help-battery-count-lines">
        <p className="emergency-help-battery-count-line">올해 무료 긴급출동</p>
        <p className="emergency-help-battery-count-line">
          총 {batteryTotalLimit}회 중 <strong>[{batteryRemaining}]</strong>회 사용 가능 🔋
        </p>
      </div>
      <button
        className="emergency-help-battery-edit-toggle"
        onClick={() => {
          setShowManualEdit((prev) => !prev)
          setManualRemainingInput(String(batteryRemaining))
        }}
        type="button"
      >
        직접 수정 ✏️
      </button>
      {showManualEdit && (
        <div className="emergency-help-battery-manual">
          <input
            className="emergency-help-battery-manual-input"
            type="number"
            min={0}
            max={batteryTotalLimit}
            inputMode="numeric"
            value={manualRemainingInput}
            onChange={(e) => setManualRemainingInput(e.target.value)}
            aria-label="잔여 긴급출동 횟수"
          />
          <button className="emergency-help-battery-manual-save" onClick={handleManualSave} type="button">
            저장
          </button>
        </div>
      )}
    </div>
  )

  const renderBatterySection = () => {
    if (displayCompany && userPhone) {
      return (
        <section className="emergency-help-primary emergency-help-primary-battery">
          {renderBatteryRemainingPanel()}
          <a className="emergency-help-battery-call-btn" href={toTelHref(userPhone)}>
            📞 긴급출동 부르기 (2번)
          </a>
          <div className="emergency-help-battery-sub">
            <p>
              • <strong>{displayCompany}</strong> 긴급출동(2번)으로 연결됩니다.
            </p>
            <p>
              • 최근 1달간 방전이 3번 이상 반복됐다면, 주차장으로 출장 오는 &apos;배터리 할인매장&apos;을
              이용하는 게 반값으로 저렴해요!
            </p>
          </div>
        </section>
      )
    }

    return (
      <section className="emergency-help-primary emergency-help-primary-battery emergency-help-primary-empty">
        {renderBatteryRemainingPanel()}
        <p className="emergency-help-message emergency-help-message-battery">
          MY에서 보험사를 등록하면
          <br />
          긴급출동으로 바로 연결됩니다. 💛
        </p>
        <button
          className="emergency-help-battery-call-btn emergency-help-battery-call-btn-muted"
          onClick={onNavigateMy}
          type="button"
        >
          MY에서 보험사 등록하기
        </button>
      </section>
    )
  }

  const renderTowSection = () => {
    if (displayCompany && userPhone) {
      if (isEvVehicle) {
        return (
          <section className="emergency-help-primary emergency-help-primary-tow">
            <div className="emergency-help-tow-sub">
              <ul className="emergency-help-tow-sub-list">
                <li>어디로 갈지 모를 때는 기사님 추천 정비소 대신</li>
                <li>
                  <strong>{displayCompany}</strong> 전용 협력 정비소나 제조사 공식 서비스센터로 가달라고 하세요!
                </li>
              </ul>
            </div>
          </section>
        )
      }

      return (
        <section className="emergency-help-primary emergency-help-primary-tow">
          <a className="emergency-help-tow-call-btn" href={toTelHref(userPhone)}>
            📞 보험사 견인차 부르기 (2번)
          </a>
          <div className="emergency-help-tow-sub">
            <ul className="emergency-help-tow-sub-list">
              <li>어디로 갈지 모를 때는 기사님 추천 정비소 대신</li>
              <li>
                <strong>{displayCompany}</strong> 전용 협력 정비소나 제조사 공식 서비스센터로 가달라고 하세요!
              </li>
            </ul>
          </div>
        </section>
      )
    }

    return (
      <section className="emergency-help-primary emergency-help-primary-tow emergency-help-primary-empty">
        <p className="emergency-help-message emergency-help-message-tow">
          MY에서 보험사를 등록하면
          <br />
          보험사 견인차로 바로 연결됩니다. 💜
        </p>
        <button
          className="emergency-help-tow-call-btn emergency-help-tow-call-btn-muted"
          onClick={onNavigateMy}
          type="button"
        >
          MY에서 보험사 등록하기
        </button>
      </section>
    )
  }

  const renderTireSection = () => {
    if (displayCompany && userPhone) {
      return (
        <section className="emergency-help-primary emergency-help-primary-tire">
          <a className="emergency-help-tire-call-btn" href={toTelHref(userPhone)}>
            📞 긴급출동 부르기 (2번)
          </a>
          <div className="emergency-help-tire-sub">
            <p>
              • <strong>{displayCompany}</strong> 긴급출동(2번)으로 연결됩니다.
            </p>
            <p>• 타이어 옆면이 크게 찢어진 경우에만 견인이 필요해요.</p>
          </div>
        </section>
      )
    }

    return (
      <section className="emergency-help-primary emergency-help-primary-tire emergency-help-primary-empty">
        <p className="emergency-help-message emergency-help-message-tire">
          MY에서 보험사를 등록하면
          <br />
          긴급출동으로 바로 연결됩니다. 💙
        </p>
        <button className="emergency-help-tire-call-btn emergency-help-tire-call-btn-muted" onClick={onNavigateMy} type="button">
          MY에서 보험사 등록하기
        </button>
      </section>
    )
  }

  const renderPrimarySection = () => {
    if (isAccident) {
      return (
        <section className="emergency-help-primary emergency-help-primary-accident">
          {displayCompany && userPhone ? (
            <p className="emergency-help-message emergency-help-message-accident">
              <strong>{displayCompany}</strong> 사고접수(1번)로 연결합니다.
            </p>
          ) : (
            <p className="emergency-help-message emergency-help-message-accident">
              MY에서 보험사를 등록하면 바로 연결됩니다.
            </p>
          )}
          {renderAccidentActions()}
        </section>
      )
    }

    if (isTire) {
      return renderTireSection()
    }

    if (isBattery) {
      return renderBatterySection()
    }

    if (isTow) {
      return renderTowSection()
    }

    if (displayCompany && userPhone) {
      return (
        <section className="emergency-help-primary">
          <p className="emergency-help-message">
            {getEmergencyGuideMessage(displayCompany, emergencyType)
              .split('\n')
              .map((line, index) => (
                <span key={index}>
                  {line}
                  {index === 0 && <br />}
                </span>
              ))}
          </p>
          <p className="emergency-help-keypad-hint muted small">
            배터리·타이어·견인은 2번을 눌러주세요.
          </p>
          <a className="btn primary full emergency-help-call-btn" href={toTelHref(userPhone)}>
            {displayCompany}로 바로 전화걸기 📞
            <span className="emergency-help-call-phone">{userPhone}</span>
          </a>
        </section>
      )
    }

    return (
      <section className="emergency-help-primary emergency-help-primary-empty">
        <p className="emergency-help-message">
          MY에서 보험사를 등록하면
          <br />
          내 보험사 긴급출동으로 바로 연결해 드릴게요. 💕
        </p>
        <button className="btn secondary full" onClick={onNavigateMy} type="button">
          MY에서 보험사 등록하기
        </button>
      </section>
    )
  }

  return (
    <div className="modal-overlay emergency-help-overlay" onClick={onClose} role="presentation">
      <div
        className={`emergency-help-modal help-guide-modal ${modalModeClass}`.trim()}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="emergency-help-title"
      >
        <OverlayHeader
          leading={
            <span className={`emergency-help-badge ${cheatKeyMode}`.trim()}>{emergencyLabel}</span>
          }
          title={
            <h3 id="emergency-help-title" className={`overlay-header-title emergency-help-title ${cheatKeyMode}`.trim()}>
              {isAccident
                ? '사고 대응 치트키 🪄'
                : isTire
                  ? '타이어 펑크 치트키 🛞'
                  : isBattery
                    ? '배터리 방전 치트키 🔋'
                    : isTow
                      ? '견인 필요 치트키 🚛'
                      : '긴급 도움이 필요하시군요'}
            </h3>
          }
          onClose={onClose}
        />

        <p
          className={`emergency-help-sub ${cheatKeyMode} ${!cheatKeyMode ? 'muted small' : ''}`.trim()}
        >
          {isAccident
            ? '당황하지 마세요. 차비서가 함께할게요.'
            : isTire
              ? '당황하지 마세요. 현장에서 바로 고칠 수 있어요.'
              : isBattery
                ? '당황하지 마세요. 무료로 시동을 켤 수 있어요.'
                : isTow
                  ? '당황하지 마세요. 사설 렉카는 절대 금지!'
                  : '당황하지 마세요, 차비서가 안내해 드릴게요.'}
        </p>

        {isTire && (
          <div className="emergency-help-tire-info">
            <p className="emergency-help-tire-info-body">
              너무 걱정 마세요! 단순 못 박힘은 현장에서 5분 만에 무료 수리 가능합니다.
            </p>
            <p className="emergency-help-tire-info-strong">💡 정비소로 견인하지 않아도 돼요!</p>
          </div>
        )}

        {isBattery && (
          <div className="emergency-help-battery-info">
            <p className="emergency-help-battery-info-title">💡 현장 비싼 교체 절대 금지!</p>
            <p className="emergency-help-battery-info-body">
              단순 방전은 보험사 기사님의 &apos;무료 충전(점프)&apos;만으로도 살아납니다. 시동을 건 뒤 1시간
              정도 드라이브하며 충전해 주세요!
            </p>
            <p className="emergency-help-battery-info-warning">🛑 현장 교체는 시중보다 훨씬 비싸요!</p>
          </div>
        )}

        {isBattery && showClipboardPrompt && (
          <button
            className="emergency-help-battery-clipboard-btn"
            onClick={handleClipboardUpdate}
            type="button"
          >
            📋 방금 복사한 문자로 잔여 횟수 업데이트하기
          </button>
        )}

        {isTow && (
          <div className="emergency-help-tow-info">
            <p className="emergency-help-tow-info-title">💡 사설 견인차 절대 거절하세요!</p>
            <p className="emergency-help-tow-info-body">
              도로에서 먼저 다가오는 사설 렉카는 무조건 거절하고, 반드시 내가 가입한 보험사 견인차만
              이용하세요. 보험사 견인은 기본 10~50km까지 전액 무료입니다!
            </p>
            <p className="emergency-help-tow-info-warning">
              🛑 사설 렉카에 차를 맡기면 수십만 원의 바가지 요금이 청구될 수 있어요!
            </p>
          </div>
        )}

        {renderPrimarySection()}

        {isAccident && (
          <div className="emergency-help-accident-warning">
            <ul className="emergency-help-accident-warning-list">
              <li className="emergency-help-accident-warning-strong">🛑 현장 합의 절대 금지!</li>
              <li>우리 보험사 직원이 올 때까지 꼭 기다리세요.</li>
            </ul>
          </div>
        )}

        <InsurancePhoneConnectSection
          car={car}
          onNavigateMy={onNavigateMy}
          showPrimaryButton={isEvVehicle && isTow}
          showEvTowWarning={isEvVehicle && isTow}
          className="emergency-help-insurance-list"
        />

        {isAccident && showCameraGuide && (
          <div
            className="emergency-help-camera-layer"
            onClick={() => setShowCameraGuide(false)}
            role="presentation"
          >
            <div
              className="emergency-help-photo-guide-modal"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="emergency-photo-guide-title"
            >
              <OverlayHeader
                title={
                  <h4 id="emergency-photo-guide-title" className="overlay-header-title emergency-help-photo-guide-title">
                    [📸 사고 증거 확보 치트키]
                  </h4>
                }
                onClose={() => setShowCameraGuide(false)}
              />
              <div className="emergency-help-photo-guide-body">
                <section className="emergency-help-photo-guide-section">
                  <p className="emergency-help-photo-guide-section-title">■ 현장 사진 촬영 가이드</p>
                  <ul className="emergency-help-photo-guide-list">
                    <li>내 차와 상대 차의 파손 부위 근접 사진</li>
                    <li>
                      바퀴 방향과 차선이 보이도록
                      <br />
                      <span className="emergency-help-photo-guide-indent">멀리서 전체 사진 2~3장 촬영</span>
                    </li>
                  </ul>
                </section>
                <section className="emergency-help-photo-guide-section">
                  <p className="emergency-help-photo-guide-section-title">■ 블랙박스 확보 가이드</p>
                  <ul className="emergency-help-photo-guide-list">
                    <li>
                      영상이 덮어쓰기로 지워지지 않게
                      <br />
                      <span className="emergency-help-photo-guide-indent">
                        블랙박스 전원을 끄거나 메모리칩을 꼭 뽑으세요! ⚠️
                      </span>
                    </li>
                    <li>
                      사각지대를 대비해 주변 목격 차량의
                      <br />
                      <span className="emergency-help-photo-guide-indent">번호판을 사진으로 찍어두세요.</span>
                    </li>
                  </ul>
                </section>
              </div>
              <button
                className="emergency-help-photo-guide-confirm"
                onClick={handleConfirmPhotoCapture}
                type="button"
              >
                확인하고 촬영하기
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
