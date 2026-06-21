import type { MyGarageCar, UserProfile } from '../types'
import type { GarageCarRegistrationInput } from '../utils/garageCars'
import MyGarageSection from '../components/MyGarageSection'
import MyProfileSection from '../components/MyProfileSection'

interface MyPageProps {
  userProfile: UserProfile
  onUpdateProfile: (profile: UserProfile) => void
  myCars: MyGarageCar[]
  selectedCarId: string
  deletedGarageCarIds?: string[]
  garageListRevision?: number
  onAddCar: (input: GarageCarRegistrationInput) => void
  onUpdateCar: (carId: string, input: GarageCarRegistrationInput) => void
  onSelectCar: (carId: string) => void
  onDeleteCar: (carId: string) => void
}

export default function MyPage({
  userProfile,
  onUpdateProfile,
  myCars,
  selectedCarId,
  deletedGarageCarIds,
  garageListRevision,
  onAddCar,
  onUpdateCar,
  onSelectCar,
  onDeleteCar,
}: MyPageProps) {
  return (
    <div className="page my-page">
      <MyProfileSection profile={userProfile} onUpdateProfile={onUpdateProfile} />

      <MyGarageSection
        myCars={myCars}
        selectedCarId={selectedCarId}
        deletedGarageCarIds={deletedGarageCarIds}
        garageListRevision={garageListRevision}
        onAddCar={onAddCar}
        onUpdateCar={onUpdateCar}
        onSelectCar={onSelectCar}
        onDeleteCar={onDeleteCar}
      />

      <section className="card tip-card tip-card-compact">
        <h3>💡 알아두면 좋아요</h3>
        <p className="tip-card-desc muted">
          MY에서 프로필·차량·보험 정보를 관리하면 홈 아바타와 맞춤 브리핑에 바로 반영돼요. 홈에서
          선택한 차량 기준으로 정비·지출 데이터가 연동됩니다.
        </p>
      </section>
    </div>
  )
}
