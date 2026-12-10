import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { apiUrl } from '@/test/handlers'
import { server } from '@/test/server'

import { ApiError } from './ApiError'
import { httpClient } from './httpClient'

const itemSchema = z.object({ id: z.number() })

describe('httpClient', () => {
  it('builds the URL from the base, path and non-empty params', async () => {
    let requestedUrl: URL | undefined
    server.use(
      http.get(apiUrl('/items'), ({ request }) => {
        requestedUrl = new URL(request.url)
        return HttpResponse.json({ id: 1 })
      }),
    )

    await httpClient.request('/items', {
      params: { q: 'react', page: 2, city: undefined, salaryFrom: null, empty: '' },
      schema: itemSchema,
    })

    expect(requestedUrl?.pathname).toBe('/api/items')
    expect(Object.fromEntries(requestedUrl?.searchParams ?? [])).toEqual({ q: 'react', page: '2' })
  })

  it('parses the response with the given schema', async () => {
    server.use(http.get(apiUrl('/items'), () => HttpResponse.json({ id: 7, extra: true })))

    await expect(httpClient.request('/items', { schema: itemSchema })).resolves.toEqual({ id: 7 })
  })

  it('rejects a response that does not match the schema', async () => {
    server.use(http.get(apiUrl('/items'), () => HttpResponse.json({ id: 'nope' })))

    await expect(httpClient.request('/items', { schema: itemSchema })).rejects.toBeInstanceOf(
      z.ZodError,
    )
  })

  it('returns undefined for 204 No Content', async () => {
    server.use(http.post(apiUrl('/items/1'), () => new HttpResponse(null, { status: 204 })))

    await expect(httpClient.request('/items/1', { method: 'POST' })).resolves.toBeUndefined()
  })

  it('throws ApiError with the message from the body', async () => {
    server.use(
      http.get(apiUrl('/items/1'), () =>
        HttpResponse.json({ message: 'Not Found' }, { status: 404 }),
      ),
    )

    const error: unknown = await httpClient
      .request('/items/1', { schema: itemSchema })
      .catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'Not Found', isNotFound: true })
  })

  it('uses the first field error of a validation response', async () => {
    server.use(
      http.get(apiUrl('/items'), () =>
        HttpResponse.json({ errors: { salaryFrom: 'Вкажіть ціле число' } }, { status: 422 }),
      ),
    )

    await expect(httpClient.request('/items', { schema: itemSchema })).rejects.toMatchObject({
      status: 422,
      message: 'Вкажіть ціле число',
      isClientError: true,
      isValidationError: true,
    })
  })

  it('falls back to the status when the error body is not JSON', async () => {
    server.use(http.get(apiUrl('/items'), () => new HttpResponse('oops', { status: 500 })))

    await expect(httpClient.request('/items', { schema: itemSchema })).rejects.toMatchObject({
      status: 500,
      isClientError: false,
      isValidationError: false,
    })
  })
})
