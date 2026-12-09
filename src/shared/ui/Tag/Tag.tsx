import type { ReactNode } from 'react'

import { cn } from '@/shared/lib'

import styles from './Tag.module.scss'

type Props = {
  children: ReactNode
  className?: string
}

export const Tag = ({ children, className }: Props) => (
  <span className={cn(styles.tag, className)}>{children}</span>
)
