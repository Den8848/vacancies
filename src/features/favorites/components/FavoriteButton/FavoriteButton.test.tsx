import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderWithProviders } from '@/test/renderWithProviders'

import { FavoriteButton } from './FavoriteButton'

const vacancy = { id: 1, title: 'Frontend-розробник', isFavorite: false }

describe('FavoriteButton', () => {
  it('renders an icon toggle with a constant label and aria-pressed', () => {
    const { unmount } = renderWithProviders(<FavoriteButton vacancy={vacancy} variant="icon" />)
    expect(
      screen.getByRole('button', { name: 'Зберегти вакансію «Frontend-розробник»' }),
    ).toHaveAttribute('aria-pressed', 'false')
    unmount()

    renderWithProviders(<FavoriteButton vacancy={{ ...vacancy, isFavorite: true }} />)
    expect(
      screen.getByRole('button', { name: 'Зберегти вакансію «Frontend-розробник»' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('renders a text button that reflects the saved state', () => {
    const { unmount } = renderWithProviders(<FavoriteButton vacancy={vacancy} variant="button" />)
    expect(screen.getByRole('button', { name: 'Зберегти' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    unmount()

    renderWithProviders(
      <FavoriteButton vacancy={{ ...vacancy, isFavorite: true }} variant="button" />,
    )
    expect(screen.getByRole('button', { name: 'Збережено' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
