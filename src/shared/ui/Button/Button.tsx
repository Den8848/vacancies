import type { ComponentPropsWithoutRef } from 'react'

import { cn } from '@/shared/lib'

import styles from './Button.module.scss'

export type ButtonVariant = 'primary' | 'secondary'

type Props = ComponentPropsWithoutRef<'button'> & {
  variant?: ButtonVariant
  fullWidth?: boolean
}

export const Button = ({
  variant = 'primary',
  fullWidth = false,
  type = 'button',
  className,
  ...rest
}: Props) => (
  <button
    type={type}
    className={cn(styles.button, styles[variant], fullWidth && styles.fullWidth, className)}
    {...rest}
  />
)
