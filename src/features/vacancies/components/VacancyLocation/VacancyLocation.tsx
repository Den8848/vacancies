import { cn } from '@/shared/lib'
import { Icon } from '@/shared/ui'

import type { City } from '../../api'
import { getLocationLabel } from '../../lib'
import styles from './VacancyLocation.module.scss'

type Props = {
  city: City | null
  remote: boolean
  className?: string
}

export const VacancyLocation = ({ city, remote, className }: Props) => {
  const label = getLocationLabel(city, remote)
  if (!label) return null

  return (
    <p className={cn(styles.location, className)}>
      <Icon name="map-pin" size={16} />
      <span>{label}</span>
    </p>
  )
}
