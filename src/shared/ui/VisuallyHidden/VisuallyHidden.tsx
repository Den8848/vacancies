import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/shared/lib'

import styles from './VisuallyHidden.module.scss'

type Props = ComponentPropsWithoutRef<'span'>

export const VisuallyHidden = ({ className, ...rest }: Props) => (
  <span className={cn(styles.root, className)} {...rest} />
)
