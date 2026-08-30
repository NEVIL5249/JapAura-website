import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

function spaFallbackRoutes(routes) {
  return {
    name: 'spa-fallback-routes',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist')
      const indexHtml = resolve(outDir, 'index.html')

      copyFileSync(indexHtml, resolve(outDir, '404.html'))

      for (const route of routes) {
        const routeDir = resolve(outDir, route)
        mkdirSync(routeDir, { recursive: true })
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'))
        copyFileSync(indexHtml, resolve(outDir, `${route}.html`))
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), spaFallbackRoutes(['privacy-policy'])],
})
