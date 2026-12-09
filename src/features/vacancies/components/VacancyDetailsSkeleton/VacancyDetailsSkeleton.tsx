import { Skeleton, VisuallyHidden } from '@/shared/ui'

import styles from './VacancyDetailsSkeleton.module.scss'

export const VacancyDetailsSkeleton = () => (
  <div role="status" className={styles.card}>
    <VisuallyHidden>Завантаження вакансії…</VisuallyHidden>
    <div className={styles.header}>
      <Skeleton className={styles.avatar} />
      <div className={styles.heading}>
        <Skeleton className={styles.title} />
        <Skeleton className={styles.company} />
      </div>
    </div>
    <Skeleton className={styles.facts} />
    <div className={styles.text}>
      <Skeleton className={styles.line} />
      <Skeleton className={styles.line} />
      <Skeleton className={styles.lineShort} />
    </div>
  </div>
)
