import type { ComponentPropsWithoutRef } from 'react'
import { Link } from 'react-router'

import { cn } from '@/shared/lib'

import { Icon } from '../Icon'
import styles from './BackLink.module.scss'

type Props = ComponentPropsWithoutRef<typeof Link>

export const BackLink = ({ className, children, ...rest }: Props) => (
  <Link className={cn(styles.link, className)} {...rest}>
    <Icon name="arrow-left" size={20} />
    {children}
  </Link>
)
