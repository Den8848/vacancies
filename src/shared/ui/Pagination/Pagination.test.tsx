import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Pagination } from './Pagination'

const renderPagination = (page: number, pages: number) => {
  const onPageChange = vi.fn<(page: number) => void>()
  render(<Pagination page={page} pages={pages} onPageChange={onPageChange} />)
  return { onPageChange, user: userEvent.setup() }
}

describe('Pagination', () => {
  it('renders nothing for a single page', () => {
    renderPagination(1, 1)
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('marks the current page', () => {
    renderPagination(2, 5)
    expect(screen.getByRole('button', { name: 'Сторінка 2' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('button', { name: 'Сторінка 3' })).not.toHaveAttribute('aria-current')
  })

  it('disables the previous arrow on the first page and the next arrow on the last', () => {
    const { unmount } = render(<Pagination page={1} pages={3} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Попередня сторінка' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Наступна сторінка' })).toBeEnabled()
    unmount()

    render(<Pagination page={3} pages={3} onPageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Наступна сторінка' })).toBeDisabled()
  })

  it('calls onPageChange with the target page', async () => {
    const { onPageChange, user } = renderPagination(5, 10)

    await user.click(screen.getByRole('button', { name: 'Сторінка 6' }))
    await user.click(screen.getByRole('button', { name: 'Попередня сторінка' }))
    await user.click(screen.getByRole('button', { name: 'Наступна сторінка' }))

    expect(onPageChange.mock.calls).toEqual([[6], [4], [6]])
  })

  it('does not fire for the current page', async () => {
    const { onPageChange, user } = renderPagination(2, 5)
    await user.click(screen.getByRole('button', { name: 'Сторінка 2' }))
    expect(onPageChange).not.toHaveBeenCalled()
  })

  it('collapses distant pages into ellipses', () => {
    renderPagination(5, 10)
    const pageButtons = screen
      .getAllByRole('button', { name: /^Сторінка/ })
      .map((button) => button.textContent)
    expect(pageButtons).toEqual(['1', '4', '5', '6', '10'])
  })

  describe('on small screens', () => {
    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('shows fewer page numbers so the row fits a phone', () => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
      )
      renderPagination(5, 10)

      const pageButtons = screen
        .getAllByRole('button', { name: /^Сторінка/ })
        .map((button) => button.textContent)
      expect(pageButtons).toEqual(['1', '5', '10'])
    })
  })
})
