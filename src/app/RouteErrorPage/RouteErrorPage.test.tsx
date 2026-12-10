import { render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

import { RouteErrorPage } from './RouteErrorPage'

const HTTP_NOT_FOUND = 404

const renderFailingRoute = (error: unknown) => {
  const router = createMemoryRouter([
    {
      path: '/',
      loader: () => {
        throw error
      },
      errorElement: <RouteErrorPage />,
      hydrateFallbackElement: null,
    },
  ])
  render(<RouterProvider router={router} />)
}

describe('RouteErrorPage', () => {
  it('shows the not found page with its own title for a 404 response', async () => {
    renderFailingRoute(new Response(null, { status: HTTP_NOT_FOUND }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Сторінку не знайдено' }),
    ).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Сторінку не знайдено — Вакансії'))
  })

  it('shows a generic error with a reload button otherwise', async () => {
    renderFailingRoute(new Error('Boom'))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Щось пішло не так' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Оновити сторінку' })).toBeInTheDocument()
    await waitFor(() => expect(document.title).toBe('Щось пішло не так — Вакансії'))
  })
})
