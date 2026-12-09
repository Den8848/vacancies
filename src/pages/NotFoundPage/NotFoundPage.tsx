import { ROUTES } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib'
import { BackLink } from '@/shared/ui'

import styles from './NotFoundPage.module.scss'

const TITLE = 'Сторінку не знайдено'

export const NotFoundPage = () => {
  useDocumentTitle(TITLE)

  return (
    <section className={styles.root} aria-labelledby="not-found-title">
      <h1 id="not-found-title" className={styles.title}>
        {TITLE}
      </h1>
      <p className={styles.text}>Можливо, її видалили або в адресі є помилка.</p>
      <BackLink to={ROUTES.home}>До списку вакансій</BackLink>
    </section>
  )
}
