import { MOBILE_MEDIA_QUERY } from '@/shared/config/breakpoints'
import { cn, getPaginationRange, useMediaQuery } from '@/shared/lib'

import { Icon } from '../Icon'
import styles from './Pagination.module.scss'

type Props = {
  page: number
  pages: number
  onPageChange: (page: number) => void
  className?: string
}

const FIRST_PAGE = 1
// Fewer page numbers on phones keeps the row at most 7 items, so it fits a 320px screen.
const COMPACT_SIBLINGS = 0
const DEFAULT_SIBLINGS = 1

export const Pagination = ({ page, pages, onPageChange, className }: Props) => {
  const isCompact = useMediaQuery(MOBILE_MEDIA_QUERY)

  if (pages <= FIRST_PAGE) return null

  const items = getPaginationRange(page, pages, isCompact ? COMPACT_SIBLINGS : DEFAULT_SIBLINGS)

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
