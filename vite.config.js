import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function resolveApiTarget(env) {
  if (env.VITE_PROXY_TARGET) return env.VITE_PROXY_TARGET
  const portFile = join(process.cwd(), 'server', '.dev-api-port')
  if (existsSync(portFile)) {
    try {
      const port = readFileSync(portFile, 'utf8').trim()
      if (/^\d+$/.test(port)) return `http://localhost:${port}`
    } catch {
      /* ignore */
    }
  }
  return 'http://localhost:5000'
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiTarget = resolveApiTarget(env)

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
