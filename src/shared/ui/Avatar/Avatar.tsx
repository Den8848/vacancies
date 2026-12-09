import { cn } from '@/shared/lib'

import styles from './Avatar.module.scss'
import { getAvatarTone, getInitial } from './avatarUtils'

export type AvatarVariant = 'card' | 'details'

type Props = {
  name: string
  variant?: AvatarVariant
  className?: string
}

// Decorative: the company name is always rendered as text next to the avatar.
// Company logos are not used: the API only returns size placeholders, not real logos.
export const Avatar = ({ name, variant = 'card', className }: Props) => (
  <div
    className={cn(styles.avatar, styles[variant], styles[`tone${getAvatarTone(name)}`], className)}
    aria-hidden="true"
  >
    {getInitial(name)}
  </div>
)
