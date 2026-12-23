import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import adminLocal from './admin-local.js'

// Las direcciones internas de /nueva (ej. /nueva/motos) se sirven con su propio index.
const rutasNueva = () => {
  // Con llaves: si devolviera algo, Vite lo tomaría como paso posterior y lo ejecutaría.
  const usar = (servidor: { middlewares: { use: (f: (req: { url?: string }, res: unknown, next: () => void) => void) => void } }) => {
    servidor.middlewares.use((req, _res, next) => {
      if (/^\/nueva(\/[^.?]*)?(\?.*)?$/.test(req.url ?? '')) req.url = '/nueva/index.html'
      next()
    })
  }
  return { name: 'rutas-nueva', configureServer: usar, configurePreviewServer: usar }
}

export default defineConfig({
  build: { rollupOptions: { input: { actual: 'index.html', nueva: 'nueva/index.html' } } },
  plugins: [react(), rutasNueva(), adminLocal()],
  server: {
    port: 3000,
    open: '/nueva/',
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true
      }
    }
  },
})
