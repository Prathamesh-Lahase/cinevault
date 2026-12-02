import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const readBody = (req) => new Promise((resolve) => {
  let d = ''
  req.on('data', (c) => { d += c })
  req.on('end', () => { try { resolve(d ? JSON.parse(d) : {}) } catch { resolve({}) } })
})

// Local dev only: serves /api/* through the same functions Vercel runs in production.
const devApi = (env) => ({
  name: 'dev-api',
  configureServer(server) {
    for (const name of ['tmdb', 'ai-search']) {
      server.middlewares.use(`/api/${name}`, async (req, res) => {
        Object.assign(process.env, {
          TMDB_API_KEY: env.TMDB_API_KEY || env.VITE_TMDB_API_KEY || '',
          GEMINI_API_KEY: env.GEMINI_API_KEY || '',
          GEMINI_MODEL: env.GEMINI_MODEL || '',
          FIREBASE_API_KEY: env.VITE_FIREBASE_API_KEY || ''
        })
        req.query = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams)
        req.body = req.method === 'POST' ? await readBody(req) : undefined
        res.status = (c) => { res.statusCode = c; return res }
        res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)) }
        try {
          const { default: handler } = await server.ssrLoadModule(`/api/${name}.js`)
          await handler(req, res)
        } catch (e) { res.status(500).json({ error: String(e.message) }) }
      })
    }
  }
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), devApi(loadEnv(mode, process.cwd(), ''))],
  test: { include: ['tests/**/*.test.js'] }
}))
