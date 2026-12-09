import { z } from 'zod'

import { env } from '@/shared/config/env'

import { ApiError } from './ApiError'

type QueryParamValue = string | number | boolean | null | undefined

export type QueryParams = Record<string, QueryParamValue>

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

type RequestOptions = {
  method?: HttpMethod
  params?: QueryParams
  signal?: AbortSignal
}

const HTTP_NO_CONTENT = 204

// The API reports 422 as { errors: { field: message } } and other errors as { message }.
const errorBodySchema = z.object({
  message: z.string().optional(),
  errors: z.record(z.string(), z.string()).optional(),
})

const buildUrl = (path: string, params: QueryParams = {}): URL => {
  const url = new URL(`${env.apiBaseUrl}${path}`)

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }

  return url
}

const readErrorMessage = async (response: Response): Promise<string> => {
  const fallback = response.statusText || `Request failed with status ${response.status}`

  try {
    const body = errorBodySchema.safeParse(await response.json())
    if (!body.success) return fallback

    const { message, errors } = body.data
    return message ?? (errors && Object.values(errors)[0]) ?? fallback
  } catch {
    // The error body is not JSON: the status text is the best description available.
    return fallback
  }
}

function request<TSchema extends z.ZodType>(
  path: string,
  options: RequestOptions & { schema: TSchema },
): Promise<z.output<TSchema>>
function request(path: string, options?: RequestOptions): Promise<undefined>
async function request(
  path: string,
  { method = 'GET', params, signal, schema }: RequestOptions & { schema?: z.ZodType } = {},
): Promise<unknown> {
  const response = await fetch(buildUrl(path, params), {
    method,
    signal,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response))
  }

  if (response.status === HTTP_NO_CONTENT || !schema) return undefined

  return schema.parse(await response.json())
}

export const httpClient = { request }
