import { fileURLToPath, URL } from 'node:url'

import react from '@vitejs/plugin-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'
import { configDefaults } from 'vitest/config'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    svgr(),
    mode === 'analyze' &&
      visualizer({ filename: 'dist/stats.html', open: true, gzipSize: true, brotliSize: true }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    env: { VITE_API_BASE_URL: 'http://api.test/api' },
    passWithNoTests: true,
    // Playwright specs run in a real browser via npm run test:e2e.
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
}))
