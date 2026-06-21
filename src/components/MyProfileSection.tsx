import { useRef, type ChangeEvent } from 'react'
import type { UserProfile } from '../types'
import UserProfileAvatar from './UserProfileAvatar'
import { compressImageDataUrl } from '../utils/imageCompress'

interface MyProfileSectionProps {
  profile: UserProfile
  onUpdateProfile: (profile: UserProfile) => void
}

export default function MyProfileSection({ profile, onUpdateProfile }: MyProfileSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoClick = () => {
    fileInputRef.current?.click()
  }

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !file.type.startsWith('image/')) return

    const reader = new FileReader()
    reader.onload = async () => {
      const dataUrl = reader.result as string
      try {
        const compressed = await compressImageDataUrl(dataUrl)
        onUpdateProfile({ ...profile, profilePhoto: compressed })
      } catch {
        onUpdateProfile({ ...profile, profilePhoto: dataUrl })
      }
    }
    reader.readAsDataURL(file)
  }

  const handleRemovePhoto = () => {
    onUpdateProfile({ ...profile, profilePhoto: undefined })
  }

  return (
    <section className="my-profile-block card">
      <div className="my-profile-photo-wrap">
        <UserProfileAvatar profile={profile} className="my-profile-avatar" />
        <button
          type="button"
          className="my-profile-photo-btn"
          onClick={handlePhotoClick}
          aria-label="프로필 사진 변경"
        >
          📷
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          onChange={handlePhotoChange}
        />
      </div>
      <div className="my-profile-content">
        <p className="my-profile-greeting">
          안녕하세요, <strong>{profile.displayName}</strong>님!
        </p>
        <p className="my-profile-sub muted">
          프로필 사진을 등록하면 메인화면 좌측 상단에 바로 반영돼요.
        </p>
        {profile.profilePhoto && (
          <button type="button" className="btn secondary sm my-profile-remove-photo" onClick={handleRemovePhoto}>
            기본 아바타로 되돌리기
          </button>
        )}
      </div>
    </section>
  )
}
