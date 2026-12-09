import { cn, getPaginationRange } from '@/shared/lib'

import { Icon } from '../Icon'
import styles from './Pagination.module.scss'

type Props = {
  page: number
  pages: number
  onPageChange: (page: number) => void
  className?: string
}

const FIRST_PAGE = 1

export const Pagination = ({ page, pages, onPageChange, className }: Props) => {
  if (pages <= FIRST_PAGE) return null

  const items = getPaginationRange(page, pages)

  return (
    <nav aria-label="Пагінація" className={cn(styles.pagination, className)}>
      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={styles.item}
            aria-label="Попередня сторінка"
            disabled={page <= FIRST_PAGE}
            onClick={() => onPageChange(page - 1)}
          >
            <Icon name="arrow-left" />
          </button>
        </li>

        {items.map((item) =>
          typeof item === 'number' ? (
            <li key={item}>
              <button
                type="button"
                className={cn(styles.item, item === page && styles.active)}
                aria-label={`Сторінка ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => {
                  if (item !== page) onPageChange(item)
                }}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className={styles.item} aria-hidden="true">
              …
            </li>
          ),
        )}

        <li>
          <button
            type="button"
            className={styles.item}
            aria-label="Наступна сторінка"
            disabled={page >= pages}
            onClick={() => onPageChange(page + 1)}
          >
            <Icon name="arrow-right" />
          </button>
        </li>
      </ul>
    </nav>
  )
}
