import type { ReactNode } from 'react'

import { cn } from '@/shared/lib'

import styles from './Badge.module.scss'

export type BadgeVariant = 'hot' | 'closed'
export type BadgeSize = 'sm' | 'md'

type Props = {
  variant: BadgeVariant
  size?: BadgeSize
  children: ReactNode
  className?: string
}

export const Badge = ({ variant, size = 'sm', children, className }: Props) => (
  <span className={cn(styles.badge, styles[variant], styles[size], className)}>{children}</span>
)
