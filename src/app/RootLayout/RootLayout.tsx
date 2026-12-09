import { useEffect, useRef, type ReactNode } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'

import styles from './RootLayout.module.scss'

type Props = {
  // Rendered instead of the matched route, e.g. by error and loading fallbacks.
  children?: ReactNode
}

export const RootLayout = ({ children }: Props) => {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const previousPathname = useRef(pathname)

  // A client-side navigation does not move focus like a page load does: without this,
  // keyboard and screen reader users stay on the link they activated on the previous page.
  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className={styles.page}>
      <main ref={mainRef} tabIndex={-1} className={styles.main}>
        {children ?? <Outlet />}
      </main>
      <ScrollRestoration />
    </div>
  )
}
