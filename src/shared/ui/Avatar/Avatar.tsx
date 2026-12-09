import { useState } from 'react'

import { cn } from '@/shared/lib'

import styles from './Avatar.module.scss'
import { getAvatarTone, getInitial } from './avatarUtils'

export type AvatarVariant = 'card' | 'details'

type Props = {
  name: string
  src: string | null
  variant?: AvatarVariant
  className?: string
}

// Decorative: the company name is always rendered as text next to the avatar.
export const Avatar = ({ name, src, variant = 'card', className }: Props) => {
  // Storing the failed URL (not a boolean) resets the fallback automatically when src changes.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = src !== null && src !== failedSrc

  return (
    <div
      className={cn(
        styles.avatar,
        styles[variant],
        !showImage && styles[`tone${getAvatarTone(name)}`],
        className,
      )}
      aria-hidden="true"
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          className={styles.image}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        getInitial(name)
      )}
    </div>
  )
}
