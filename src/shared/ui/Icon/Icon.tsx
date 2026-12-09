import { cn } from '@/shared/lib'

import styles from './Icon.module.scss'
import ArrowLeft from './icons/arrow-left.svg?react'
import ArrowRight from './icons/arrow-right.svg?react'
import Check from './icons/check.svg?react'
import ChevronDown from './icons/chevron-down.svg?react'
import HeartFilled from './icons/heart-filled.svg?react'
import Heart from './icons/heart.svg?react'
import MapPin from './icons/map-pin.svg?react'
import Search from './icons/search.svg?react'

const icons = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  check: Check,
  'chevron-down': ChevronDown,
  heart: Heart,
  'heart-filled': HeartFilled,
  'map-pin': MapPin,
  search: Search,
} as const

export type IconName = keyof typeof icons
export type IconSize = 16 | 20 | 24

const DEFAULT_SIZE: IconSize = 24

type Props = {
  name: IconName
  size?: IconSize
  className?: string
}

// Icons are decorative: meaning is conveyed by adjacent text or the parent's aria-label.
export const Icon = ({ name, size = DEFAULT_SIZE, className }: Props) => {
  const Svg = icons[name]

  return (
    <Svg
      width={size}
      height={size}
      className={cn(styles.icon, className)}
      aria-hidden="true"
      focusable="false"
    />
  )
}
