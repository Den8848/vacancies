import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'

import { cn } from '@/shared/lib'

import { Icon } from '../Icon'
import styles from './Checkbox.module.scss'

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'type'> & {
  label: ReactNode
}

// The native checkbox is kept (appearance: none) so keyboard, focus and form semantics work as is.
export const Checkbox = forwardRef<HTMLInputElement, Props>(
  ({ label, className, ...rest }, ref) => (
    <label className={cn(styles.root, className)}>
      <span className={styles.control}>
        <input ref={ref} type="checkbox" className={styles.input} {...rest} />
        <Icon name="check" size={16} className={styles.check} />
      </span>
      <span>{label}</span>
    </label>
  ),
)

Checkbox.displayName = 'Checkbox'
