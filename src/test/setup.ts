import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { server } from './server'

// Any request without a handler is a test bug, not something to silently pass through.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  // Vitest globals are disabled, so RTL cannot register its automatic cleanup.
  cleanup()
  server.resetHandlers()
})

afterAll(() => server.close())
