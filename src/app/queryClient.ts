import { QueryClient } from '@tanstack/react-query'
import { ZodError } from 'zod'

import { isApiError } from '@/shared/api'

const STALE_TIME_MS = 30_000
const MAX_RETRIES = 1

// Client errors and schema mismatches are deterministic: repeating the request cannot fix them.
const shouldRetry = (failureCount: number, error: Error): boolean => {
  if (isApiError(error) && error.isClientError) return false
  if (error instanceof ZodError) return false
  return failureCount < MAX_RETRIES
}

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        refetchOnWindowFocus: false,
        retry: shouldRetry,
      },
    },
  })
