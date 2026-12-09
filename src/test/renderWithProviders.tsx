import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'

import { createQueryClient } from '@/app/queryClient'
import { routes as appRoutes } from '@/app/routes'

type Options = {
  route?: string
}

const createTestQueryClient = () => {
  const queryClient = createQueryClient()
  const defaults = queryClient.getDefaultOptions()
  queryClient.setDefaultOptions({
    ...defaults,
    queries: { ...defaults.queries, retry: false },
    mutations: { ...defaults.mutations, retry: false },
  })
  return queryClient
}

// Without a ui argument the real application routes are rendered, as in the browser.
export const renderWithProviders = (ui?: ReactElement, { route = '/' }: Options = {}) => {
  const queryClient = createTestQueryClient()
  const routes: RouteObject[] = ui ? [{ path: '*', element: ui }] : appRoutes
  const router = createMemoryRouter(routes, { initialEntries: [route] })

  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )

  return { ...result, user: userEvent.setup(), queryClient, router }
}
