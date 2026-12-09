import { Skeleton, VisuallyHidden } from '@/shared/ui'

import styles from './VacancyListSkeleton.module.scss'

// Static placeholders never reorder, but keys must still be stable and not array indexes.
const PLACEHOLDER_KEYS = ['first', 'second', 'third', 'fourth'] as const

export const VacancyListSkeleton = () => (
  <div role="status" className={styles.list}>
    <VisuallyHidden>Завантаження вакансій…</VisuallyHidden>
    {PLACEHOLDER_KEYS.map((key) => (
      <div key={key} className={styles.card}>
        <Skeleton className={styles.avatar} />
        <div className={styles.body}>
          <Skeleton className={styles.title} />
          <Skeleton className={styles.line} />
          <Skeleton className={styles.lineShort} />
        </div>
      </div>
    ))}
  </div>
)
