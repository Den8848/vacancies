import { useEffect } from 'react'

const APP_TITLE = 'Вакансії'

// React 18 has no built-in <title> support, so the title is synced as a side effect.
export const useDocumentTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} — ${APP_TITLE}` : APP_TITLE
  }, [title])
}
