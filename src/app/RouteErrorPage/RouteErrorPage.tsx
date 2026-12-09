import { isRouteErrorResponse, useRouteError } from 'react-router'

import { NotFoundPage } from '@/pages/NotFoundPage'
import { ROUTES } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib'
import { BackLink, Button } from '@/shared/ui'

import styles from './RouteErrorPage.module.scss'

const HTTP_NOT_FOUND = 404
const TITLE = 'Щось пішло не так'

export const RouteErrorPage = () => {
  const error = useRouteError()
  useDocumentTitle(TITLE)

  if (isRouteErrorResponse(error) && error.status === HTTP_NOT_FOUND) {
    return <NotFoundPage />
  }

  return (
    <section className={styles.root} role="alert" aria-labelledby="route-error-title">
      <h1 id="route-error-title" className={styles.title}>
        {TITLE}
      </h1>
      <p className={styles.text}>Сторінку не вдалося відкрити. Спробуйте оновити її.</p>
      <div className={styles.actions}>
        <Button onClick={() => window.location.reload()}>Оновити сторінку</Button>
        <BackLink to={ROUTES.home} reloadDocument>
          До списку вакансій
        </BackLink>
      </div>
    </section>
  )
}
