import { User } from 'lucide-react'
import type { UserProfile } from '../types'

interface UserProfileAvatarProps {
  profile: UserProfile
  className?: string
}

export default function UserProfileAvatar({ profile, className = '' }: UserProfileAvatarProps) {
  const classes = ['user-profile-avatar', className].filter(Boolean).join(' ')

  if (profile.profilePhoto) {
    return (
      <div className={classes}>
        <img src={profile.profilePhoto} alt={`${profile.displayName}님 프로필`} />
      </div>
    )
  }

  return (
    <div className={classes} aria-label="기본 프로필">
      <User size={26} strokeWidth={2} aria-hidden="true" />
    </div>
  )
}
