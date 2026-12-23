// Guardado del admin mientras se trabaja en la compu (solo `vite`, no existe en la web publicada).
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import path from 'node:path'

const TIPOS = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }
const MAXIMO = 8 * 1024 * 1024

async function cuerpo(req) {
  const partes = []
  let total = 0
  for await (const p of req) {
    total += p.length
    if (total > MAXIMO) throw new Error('El archivo es demasiado grande')
    partes.push(p)
  }
  return Buffer.concat(partes)
}

export default function adminLocal() {
  return {
    name: 'kumamoto-admin-local',
    apply: 'serve',
    configureServer(server) {
      const publico = server.config.publicDir
      const respaldos = path.join(server.config.root, 'respaldos')

      async function guardar(archivo, datos) {
        const destino = path.join(publico, 'data', 'nueva', archivo)
        await mkdir(respaldos, { recursive: true })
        const sello = new Date().toISOString().replace(/[:.]/g, '-')
        await copyFile(destino, path.join(respaldos, `${sello}-${archivo}`)).catch(() => {})
        await writeFile(destino, JSON.stringify(datos, null, 2) + '\n', 'utf8')
      }

      server.middlewares.use('/__admin', async (req, res) => {
        const responder = (codigo, datos) => {
          res.statusCode = codigo
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(datos))
        }
        // Solo desde esta compu y desde la propia página (no desde otros equipos ni otros sitios).
        const ip = req.socket.remoteAddress
        const host = String(req.headers.host || '').replace(/:\d+$/, '')
        const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(ip) && ['localhost', '127.0.0.1', '[::1]'].includes(host)
        if (!local || req.headers['x-admin'] !== '1') return responder(403, { error: 'Para guardar, abrí el admin desde esta compu en http://localhost:3000/admin' })

        try {
          const url = new URL(req.url, 'http://localhost')
          if (req.method === 'POST' && url.pathname === '/foto') {
            const ext = TIPOS[req.headers['content-type']]
            if (!ext) return responder(400, { error: 'La foto tiene que ser JPG, PNG o WebP' })
            const base = (url.searchParams.get('nombre') || 'foto').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'foto'
            const nombre = `${base}-${Date.now()}.${ext}`
            const carpeta = path.join(publico, 'assets', 'fotos')
            await mkdir(carpeta, { recursive: true })
            await writeFile(path.join(carpeta, nombre), await cuerpo(req))
            return responder(200, { ruta: `assets/fotos/${nombre}` })
          }
          if (req.method !== 'PUT') return responder(404, { error: 'No existe' })
          const datos = JSON.parse((await cuerpo(req)).toString('utf8'))
          if (url.pathname === '/motos' || url.pathname === '/combos') {
            if (!Array.isArray(datos) || datos.some(d => !d?.id || !d?.nombre)) return responder(400, { error: 'Falta el nombre en algún ítem' })
            await guardar(url.pathname.slice(1) + '.json', datos)
            return responder(200, { ok: true })
          }
          if (url.pathname === '/ajustes') {
            const sitio = JSON.parse(await readFile(path.join(publico, 'data', 'nueva', 'sitio.json'), 'utf8'))
            const link = String(datos.mercadoLibreUrl || '').trim()
            if (link && !/^https:\/\/([a-z0-9-]+\.)*mercadolibre\.com\.ar\//i.test(link)) return responder(400, { error: 'El link tiene que ser de mercadolibre.com.ar y empezar con https://' })
            const planilla = String(datos.planilla || '').trim()
            const id = planilla.match(/\/d\/([\w-]{20,})/)?.[1] ?? (/^[\w-]{20,}$/.test(planilla) ? planilla : null)
            if (planilla && !id) return responder(400, { error: 'Pegá el link completo de la planilla de Google' })
            sitio.repuestos.mercadoLibreUrl = link || null
            sitio.planillaId = id
            await guardar('sitio.json', sitio)
            return responder(200, { ok: true })
          }
          return responder(404, { error: 'No existe' })
        } catch (e) {
          return responder(500, { error: e.message })
        }
      })
    },
  }
}
