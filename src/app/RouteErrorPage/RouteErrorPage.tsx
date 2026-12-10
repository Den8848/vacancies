import { isRouteErrorResponse, useRouteError } from 'react-router'

import { NotFoundPage } from '@/pages/NotFoundPage'
import { ROUTES } from '@/shared/config/routes'
import { useDocumentTitle } from '@/shared/lib'
import { BackLink, Button } from '@/shared/ui'

import styles from './RouteErrorPage.module.scss'

const HTTP_NOT_FOUND = 404
const TITLE = 'Щось пішло не так'

// A separate component, so its document title effect never runs on the 404 branch:
// a parent's effect fires after the child's and would overwrite the not found title.
const UnexpectedError = () => {
  useDocumentTitle(TITLE)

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

export const RouteErrorPage = () => {
  const error = useRouteError()

  return isRouteErrorResponse(error) && error.status === HTTP_NOT_FOUND ? (
    <NotFoundPage />
  ) : (
    <UnexpectedError />
  )
}
