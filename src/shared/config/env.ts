import { z } from 'zod'

const API_PATH_SUFFIX = '/api'

const envSchema = z
  .object({
    VITE_API_BASE_URL: z
      .url({ error: 'VITE_API_BASE_URL must be an absolute URL' })
      .transform((value) => value.replace(/\/+$/, ''))
      .refine((value) => value.endsWith(API_PATH_SUFFIX), {
        error: `VITE_API_BASE_URL must end with "${API_PATH_SUFFIX}"`,
      }),
  })
  .transform((raw) => ({ apiBaseUrl: raw.VITE_API_BASE_URL }))

const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(
    `Invalid environment configuration:\n${z.prettifyError(parsed.error)}\n` +
      'Copy .env.example to .env.local and fill in the values.',
  )
}

export const env = parsed.data
