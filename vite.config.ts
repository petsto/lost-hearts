import { defineConfig } from 'vite'

// Link previews need full addresses. Vercel provides the domain during its builds; elsewhere set SITE_URL.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const site = (process.env.SITE_URL ?? (domain ? `https://${domain}` : '')).replace(/\/$/, '')

export default defineConfig({
  base: './',
  // The checks in scripts/ expect the game on this port.
  server: { port: 5178, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
  plugins: [{ name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', site) }],
})
