import type { ReactNode } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'

import styles from './RootLayout.module.scss'

type Props = {
  // Rendered instead of the matched route, e.g. by error and loading fallbacks.
  children?: ReactNode
}

export const RootLayout = ({ children }: Props) => (
  <div className={styles.page}>
    <main className={styles.main}>{children ?? <Outlet />}</main>
    <ScrollRestoration />
  </div>
)
