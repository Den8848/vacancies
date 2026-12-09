import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

describe('routes', () => {
  it('renders the not found page for an unknown path', async () => {
    renderWithProviders(undefined, { route: '/missing/page' })

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Сторінку не знайдено' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'До списку вакансій' })).toHaveAttribute('href', '/')
    expect(document.title).toBe('Сторінку не знайдено — Вакансії')
  })

  it('lazily loads the vacancy details route', async () => {
    renderWithProviders(undefined, { route: '/vacancies/1' })

    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })
})
