import { cn } from '@/shared/lib'

import styles from './Skeleton.module.scss'

type Props = {
  className?: string
}

// Size and shape come from the parent via className; the loading state is announced by the parent.
export const Skeleton = ({ className }: Props) => (
  <span className={cn(styles.skeleton, className)} aria-hidden="true" />
)
