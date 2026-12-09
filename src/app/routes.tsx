import type { RouteObject } from 'react-router'

import { NotFoundPage } from '@/pages/NotFoundPage'
import { VacanciesPage } from '@/pages/VacanciesPage'
import { ROUTE_PATTERNS, ROUTES } from '@/shared/config/routes'
import { VisuallyHidden } from '@/shared/ui'

import { RootLayout } from './RootLayout'
import { RouteErrorPage } from './RouteErrorPage'

export const routes: RouteObject[] = [
  {
    path: ROUTES.home,
    element: <RootLayout />,
    // Covers failures of the layout itself, so it renders its own shell.
    errorElement: (
      <RootLayout>
        <RouteErrorPage />
      </RootLayout>
    ),
    // Shown while a lazy route is loaded on the very first navigation.
    hydrateFallbackElement: (
      <RootLayout>
        <VisuallyHidden role="status">Завантаження…</VisuallyHidden>
      </RootLayout>
    ),
    children: [
      {
        // Pathless route: page errors render inside the layout.
        errorElement: <RouteErrorPage />,
        children: [
          { index: true, element: <VacanciesPage /> },
          {
            path: ROUTE_PATTERNS.vacancy,
            lazy: async () => {
              const { VacancyDetailsPage } = await import('@/pages/VacancyDetailsPage')
              return { Component: VacancyDetailsPage }
            },
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
