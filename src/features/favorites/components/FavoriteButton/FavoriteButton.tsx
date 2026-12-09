import type { Vacancy } from '@/features/vacancies'
import { cn } from '@/shared/lib'
import { Icon } from '@/shared/ui'

import { useToggleFavorite } from '../../hooks'
import styles from './FavoriteButton.module.scss'

export type FavoriteButtonVariant = 'icon' | 'button'

type Props = {
  vacancy: Pick<Vacancy, 'id' | 'title' | 'isFavorite'>
  variant?: FavoriteButtonVariant
  className?: string
}

export const FavoriteButton = ({ vacancy, variant = 'icon', className }: Props) => {
  const { mutate } = useToggleFavorite()
  const { id, title, isFavorite } = vacancy

  const iconName = isFavorite ? 'heart-filled' : 'heart'
  const toggle = () => mutate({ id, isFavorite: !isFavorite })

  if (variant === 'icon') {
    return (
      <button
        type="button"
        className={cn(styles.icon, isFavorite && styles.active, className)}
        // A toggle button keeps a constant label; aria-pressed announces the state.
        aria-label={`Зберегти вакансію «${title}»`}
        aria-pressed={isFavorite}
        onClick={toggle}
      >
        <Icon name={iconName} />
      </button>
    )
  }

  return (
    <button
      type="button"
      className={cn(styles.button, isFavorite && styles.active, className)}
      aria-pressed={isFavorite}
      onClick={toggle}
    >
      <Icon name={iconName} />
      {isFavorite ? 'Збережено' : 'Зберегти'}
    </button>
  )
}
