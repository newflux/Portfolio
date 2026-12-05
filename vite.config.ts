import { resolve } from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin, type Connect } from 'vite'

// Match Vercel's cleanUrls locally: /contact -> contact/index.html (Vite only serves it as /contact/).
const PAGES = ['info', 'contact', 'works']
const cleanUrls = (): Plugin => {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const [path, query] = (req.url || '').split('?')
    const page = path.replace(/^\/|\/$/g, '')
    if (PAGES.includes(page) && !path.endsWith('/')) req.url = `/${page}/` + (query ? `?${query}` : '')
    next()
  }
  return {
    name: 'clean-urls',
    configureServer: (server) => { server.middlewares.use(rewrite) },
    configurePreviewServer: (server) => { server.middlewares.use(rewrite) },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cleanUrls()],
  build: {
    // the only chunk over 500 kB is three.js for the brain, which loads lazily after the page is up
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        info: resolve(import.meta.dirname, 'info/index.html'),
        contact: resolve(import.meta.dirname, 'contact/index.html'),
        works: resolve(import.meta.dirname, 'works/index.html')
      }
    }
  }
})
