import { forwardRef, type ComponentPropsWithoutRef } from 'react'

import { cn } from '@/shared/lib'

import { Icon, type IconName } from '../Icon'
import styles from './Input.module.scss'

type Props = ComponentPropsWithoutRef<'input'> & {
  icon?: IconName
}

// className styles the bordered wrapper; every other prop goes to the native input.
export const Input = forwardRef<HTMLInputElement, Props>(({ icon, className, ...rest }, ref) => (
  <div className={cn(styles.field, className)}>
    {icon && <Icon name={icon} className={styles.icon} />}
    <input ref={ref} className={styles.input} {...rest} />
  </div>
))

Input.displayName = 'Input'
