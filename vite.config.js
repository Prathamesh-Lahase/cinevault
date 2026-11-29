import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Local dev only: serves /api/tmdb through the same function Vercel runs in production.
const devApi = (env) => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use('/api/tmdb', async (req, res) => {
      process.env.TMDB_API_KEY = env.TMDB_API_KEY || env.VITE_TMDB_API_KEY || ''
      req.query = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams)
      res.status = (c) => { res.statusCode = c; return res }
      res.json = (o) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)) }
      try {
        const { default: handler } = await server.ssrLoadModule('/api/tmdb.js')
        await handler(req, res)
      } catch (e) { res.status(500).json({ error: String(e.message) }) }
    })
  }
})

export default defineConfig(({ mode }) => ({ plugins: [react(), devApi(loadEnv(mode, process.cwd(), ''))],
  test: { include: ['tests/**/*.test.js'] }
}))
