import { useMemo, useState } from 'react'
import type { Car, MyGarageCar, TabId, UserProfile } from '../types'
import HomeInsuranceBanner from '../components/HomeInsuranceBanner'
import HomeDevTestPanel from '../components/HomeDevTestPanel'
import HomeProfileHeader from '../components/HomeProfileHeader'
import HomeWeatherSection from '../components/HomeWeatherSection'
import HomeEmergencyCheatKeys, {
  type EmergencyCheatKeyItem,
} from '../components/HomeEmergencyCheatKeys'
import EvCheatKeyTipModal from '../components/EvCheatKeyTipModal'
import EvChargingErrorModal from '../components/EvChargingErrorModal'
import EvDashboardCard from '../components/EvDashboardCard'
import EmergencyHelpModal from '../components/EmergencyHelpModal'
import FineInquiryModal from '../components/FineInquiryModal'
import type { EmergencyHelpType } from '../utils/emergencyHelp'
import { buildCarProfileFromGarage, buildHomeCarProfile } from '../utils/carProfile'
import { findGarageCar } from '../utils/garageCars'
import { isElectricVehicle, type EvCheatKeyTipId } from '../utils/evVehicle'
import { garageCarToInsuranceCar } from '../utils/garageInsurance'
import type { WeatherCondition } from '../utils/weatherPersonalization'

type NavigateOptions = {
  aiMode?: 'terms' | 'dashboard'
}

interface HomePageProps {
  car: Car | null
  userProfile: UserProfile
  myCars: MyGarageCar[]
  selectedCarId: string
  onSelectCar: (carId: string) => void
  onNavigate: (tab: TabId, options?: NavigateOptions) => void
  onUpdateCar?: (car: Car) => void
  onUpdateGarageDispatch?: (
    carId: string,
    update: Pick<Car, 'emergencyServiceLimit' | 'emergencyServiceUsed'>,
  ) => void
}

const ICE_EMERGENCY_CHEAT_KEYS: EmergencyCheatKeyItem[] = [
  { id: 'accident', label: '사고났어요 💥', type: 'accident' },
  { id: 'tow', label: '견인 필요', type: 'tow' },
  { id: 'battery', label: '배터리 방전', type: 'battery' },
  { id: 'tire', label: '타이어 펑크', type: 'tire' },
  { id: 'breakdown', label: '차량 고장', type: 'breakdown' },
  { id: 'fines', label: '미납/과태료', action: 'fines-inquiry' },
]

const EV_EMERGENCY_CHEAT_KEYS: EmergencyCheatKeyItem[] = [
  { id: 'charging-error', label: '충전 오류 해결', action: 'ev-tip', tipId: 'charging-error' },
  { id: 'ev-fire', label: '전기차 화재 대처', action: 'ev-tip', tipId: 'ev-fire' },
  { id: 'tow', label: '견인 필요', type: 'tow' },
  { id: 'accident', label: '사고났어요 💥', type: 'accident' },
  { id: 'fines', label: '미납/과태료', action: 'fines-inquiry' },
]

export default function HomePage({
  car,
  userProfile,
  myCars,
  selectedCarId,
  onSelectCar,
  onNavigate,
  onUpdateCar,
  onUpdateGarageDispatch,
}: HomePageProps) {
  const [emergencyModal, setEmergencyModal] = useState<{
    type: EmergencyHelpType
    label: string
  } | null>(null)
  const [fineInquiryOpen, setFineInquiryOpen] = useState(false)
  const [evTipModal, setEvTipModal] = useState<Exclude<EvCheatKeyTipId, 'charging-error'> | null>(null)
  const [evChargingErrorOpen, setEvChargingErrorOpen] = useState(false)
  const [carSelectorOpen, setCarSelectorOpen] = useState(false)
  const [coldWaveTest, setColdWaveTest] = useState(false)
  const currentTemperature = coldWaveTest ? -7 : 15
  const [weatherCondition] = useState<WeatherCondition>('clear')
  const selectedGarageCar = useMemo(
    () => findGarageCar(myCars, selectedCarId),
    [myCars, selectedCarId],
  )
  const carProfile = useMemo(() => {
    if (selectedGarageCar) return buildCarProfileFromGarage(selectedGarageCar)
    return buildHomeCarProfile()
  }, [selectedGarageCar])

  console.log('Rendering HomePage...', {
    selectedCarId,
    hasGarageCar: Boolean(selectedGarageCar),
    profileReady: carProfile != null,
  })
  const insuranceCar = useMemo(
    () => (selectedGarageCar ? garageCarToInsuranceCar(selectedGarageCar) : null),
    [selectedGarageCar],
  )
  const emergencyCar = insuranceCar ?? car
  const isEvMode = isElectricVehicle(selectedGarageCar)
  const emergencyCheatKeys = isEvMode ? EV_EMERGENCY_CHEAT_KEYS : ICE_EMERGENCY_CHEAT_KEYS

  const handleEmergencyCarUpdate = (updated: Car) => {
    if (selectedGarageCar && onUpdateGarageDispatch) {
      onUpdateGarageDispatch(selectedGarageCar.id, {
        emergencyServiceLimit: updated.emergencyServiceLimit,
        emergencyServiceUsed: updated.emergencyServiceUsed,
      })
      return
    }
    onUpdateCar?.(updated)
  }
  const openEmergencyModal = (item: EmergencyCheatKeyItem) => {
    if ('action' in item && item.action === 'fines-inquiry') {
      setFineInquiryOpen(true)
      return
    }
    if ('action' in item && item.action === 'ev-tip') {
      if (item.tipId === 'charging-error') {
        setEvChargingErrorOpen(true)
        return
      }
      setEvTipModal(item.tipId)
      return
    }
    if ('type' in item) {
      setEmergencyModal({ type: item.type, label: item.label })
    }
  }

  const handleCarSelectorToggle = () => {
    setCarSelectorOpen((prev) => !prev)
  }

  const handleCarSelectorClose = () => {
    setCarSelectorOpen(false)
  }

  const handleSelectCar = (carId: string) => {
    onSelectCar(carId)
    setCarSelectorOpen(false)
  }

  return (
    <div className="page home-page">
      <HomeProfileHeader
        userProfile={userProfile}
        myCars={myCars}
        selectedCarId={selectedCarId}
        carSelectorOpen={carSelectorOpen}
        onCarSelectorToggle={handleCarSelectorToggle}
        onCarSelectorClose={handleCarSelectorClose}
        onSelectCar={handleSelectCar}
      />

      <HomeWeatherSection
        currentTemperature={currentTemperature}
        weatherCondition={weatherCondition}
        carProfile={carProfile}
      />

      {selectedGarageCar && isEvMode && <EvDashboardCard car={selectedGarageCar} />}

      <HomeEmergencyCheatKeys items={emergencyCheatKeys} onSelect={openEmergencyModal} />

      {insuranceCar?.insuranceCompany && <HomeInsuranceBanner car={insuranceCar} />}

      {!car && myCars.length === 0 && (
        <section className="card home-empty-card">
          <p className="muted">MY에서 차량을 등록하면 내 차 정보가 여기에 표시돼요.</p>
          <button className="btn secondary sm" onClick={() => onNavigate('my')} type="button">
            MY에서 등록하기
          </button>
        </section>
      )}

      <div className="camera-btn-wrap home-page-footer">
        <button
          className="btn camera-btn"
          onClick={() => onNavigate('ai', { aiMode: 'dashboard' })}
          type="button"
        >
          📷 경고등 사진 찍기
        </button>
        <p className="camera-btn-sub">계기판에 모르는 불이 켜졌다면 찰칵!</p>
      </div>

      <HomeDevTestPanel
        coldWaveTestActive={coldWaveTest}
        onToggleColdWaveTest={() => setColdWaveTest((prev) => !prev)}
      />

      <EmergencyHelpModal
        open={emergencyModal !== null}
        car={emergencyCar}
        emergencyType={emergencyModal?.type ?? 'breakdown'}
        emergencyLabel={emergencyModal?.label ?? '긴급 도움'}
        isEvVehicle={isEvMode}
        onClose={() => setEmergencyModal(null)}
        onNavigateMy={() => {
          setEmergencyModal(null)
          onNavigate('my')
        }}
        onUpdateCar={handleEmergencyCarUpdate}
      />

      <FineInquiryModal open={fineInquiryOpen} onClose={() => setFineInquiryOpen(false)} />

      <EvCheatKeyTipModal
        open={evTipModal !== null}
        tipId={evTipModal}
        car={emergencyCar}
        onClose={() => setEvTipModal(null)}
        onNavigateMy={() => {
          setEvTipModal(null)
          onNavigate('my')
        }}
      />

      <EvChargingErrorModal
        open={evChargingErrorOpen}
        car={emergencyCar}
        onClose={() => setEvChargingErrorOpen(false)}
        onNavigateMy={() => {
          setEvChargingErrorOpen(false)
          onNavigate('my')
        }}
      />
    </div>
  )
}
