import { httpClient } from '@/shared/api'

// Both endpoints are idempotent and answer 204, so repeated calls are safe.
export const addFavorite = (id: number) =>
  httpClient.request(`/favorites/${id}`, { method: 'POST' })

export const removeFavorite = (id: number) =>
  httpClient.request(`/favorites/${id}`, { method: 'DELETE' })
