import { forwardRef, type ComponentPropsWithoutRef } from 'react'

import { cn } from '@/shared/lib'

import { Icon } from '../Icon'
import styles from './Select.module.scss'

type Props = ComponentPropsWithoutRef<'select'>

// className styles the wrapper; every other prop goes to the native select.
export const Select = forwardRef<HTMLSelectElement, Props>(
  ({ className, children, ...rest }, ref) => (
    <div className={cn(styles.field, className)}>
      <select ref={ref} className={styles.select} {...rest}>
        {children}
      </select>
      <Icon name="chevron-down" className={styles.chevron} />
    </div>
  ),
)

Select.displayName = 'Select'
