import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import { createVacanciesPage, createVacancy } from '@/test/fixtures'
import { apiUrl } from '@/test/handlers'
import { renderWithProviders } from '@/test/renderWithProviders'
import { server } from '@/test/server'

const HTTP_NO_CONTENT = 204
const HTTP_SERVER_ERROR = 500
const VACANCY_ID = 1
const HEART_LABEL = 'Зберегти вакансію «Frontend-розробник»'

type Options = {
  initiallyFavorite?: boolean
  failWrites?: boolean
}

// A tiny in-memory backend: reads reflect the saved state, writes wait until released,
// so the test can observe the UI before the server answers.
const setupBackend = ({ initiallyFavorite = false, failWrites = false }: Options = {}) => {
  const favorites = new Set<number>(initiallyFavorite ? [VACANCY_ID] : [])
  const writes: string[] = []
  let releaseWrite: () => void = () => undefined

  const vacancy = () =>
    createVacancy({
      id: VACANCY_ID,
      title: 'Frontend-розробник',
      isFavorite: favorites.has(VACANCY_ID),
    })

  const write = (method: string, apply: (id: number) => void) => async (id: number) => {
    writes.push(method)
    await new Promise<void>((resolve) => {
      releaseWrite = resolve
    })
    if (failWrites) return HttpResponse.json({ message: 'Oops' }, { status: HTTP_SERVER_ERROR })
    apply(id)
    return new HttpResponse(null, { status: HTTP_NO_CONTENT })
  }

  const add = write('POST', (id) => favorites.add(id))
  const remove = write('DELETE', (id) => favorites.delete(id))

  server.use(
    http.get(apiUrl('/vacancies'), () => HttpResponse.json(createVacanciesPage([vacancy()]))),
    http.get(apiUrl('/vacancies/:id'), () => HttpResponse.json(vacancy())),
    http.post(apiUrl('/favorites/:id'), ({ params }) => add(Number(params.id))),
    http.delete(apiUrl('/favorites/:id'), ({ params }) => remove(Number(params.id))),
  )

  return { writes, release: () => releaseWrite() }
}

describe('useToggleFavorite', () => {
  it('saves from the list optimistically, before the server answers', async () => {
    const backend = setupBackend()
    const { user } = renderWithProviders(undefined, { route: '/' })

    const heart = await screen.findByRole('button', { name: HEART_LABEL })
    expect(heart).toHaveAttribute('aria-pressed', 'false')

    await user.click(heart)

    expect(heart).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(backend.writes).toEqual(['POST']))

    backend.release()

    // After the refetch the server state agrees with the optimistic one.
    await waitFor(() =>
      expect(screen.getByRole('button', { name: HEART_LABEL })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    )
  })

  it('rolls back when the server fails', async () => {
    const backend = setupBackend({ failWrites: true })
    const { user } = renderWithProviders(undefined, { route: '/' })

    const heart = await screen.findByRole('button', { name: HEART_LABEL })
    await user.click(heart)
    expect(heart).toHaveAttribute('aria-pressed', 'true')

    await waitFor(() => expect(backend.writes).toEqual(['POST']))
    backend.release()

    await waitFor(() =>
      expect(screen.getByRole('button', { name: HEART_LABEL })).toHaveAttribute(
        'aria-pressed',
        'false',
      ),
    )
  })

  it('toggles from the details page and keeps the list in sync', async () => {
    const backend = setupBackend({ initiallyFavorite: true })
    const { user } = renderWithProviders(undefined, { route: '/' })

    await user.click(await screen.findByRole('link', { name: 'Frontend-розробник' }))

    const saveButton = await screen.findByRole('button', { name: 'Збережено' })
    expect(saveButton).toHaveAttribute('aria-pressed', 'true')

    await user.click(saveButton)

    expect(screen.getByRole('button', { name: 'Зберегти' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await waitFor(() => expect(backend.writes).toEqual(['DELETE']))
    backend.release()

    await user.click(screen.getByRole('link', { name: 'До списку вакансій' }))

    await waitFor(() =>
      expect(screen.getByRole('button', { name: HEART_LABEL })).toHaveAttribute(
        'aria-pressed',
        'false',
      ),
    )
  })
})
