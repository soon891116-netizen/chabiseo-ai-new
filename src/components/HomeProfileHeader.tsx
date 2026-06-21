import HomeCarSelector from './HomeCarSelector'
import UserProfileAvatar from './UserProfileAvatar'
import type { MyGarageCar, UserProfile } from '../types'

interface HomeProfileHeaderProps {
  userProfile: UserProfile
  myCars: MyGarageCar[]
  selectedCarId: string
  carSelectorOpen: boolean
  onCarSelectorToggle: () => void
  onCarSelectorClose: () => void
  onSelectCar: (carId: string) => void
}

export default function HomeProfileHeader({
  userProfile,
  myCars,
  selectedCarId,
  carSelectorOpen,
  onCarSelectorToggle,
  onCarSelectorClose,
  onSelectCar,
}: HomeProfileHeaderProps) {
  return (
    <section className="home-profile-block">
      <UserProfileAvatar profile={userProfile} className="home-profile-avatar" />

      <div className="home-profile-content">
        <p className="home-profile-greeting">
          안녕하세요, <strong>{userProfile.displayName}</strong>님 👋
        </p>
        <HomeCarSelector
          myCars={myCars}
          selectedCarId={selectedCarId}
          isOpen={carSelectorOpen}
          onToggle={onCarSelectorToggle}
          onClose={onCarSelectorClose}
          onSelectCar={onSelectCar}
        />
        <p className="home-profile-sub muted">오늘도 안전운전하세요 🚗</p>
      </div>
    </section>
  )
}
