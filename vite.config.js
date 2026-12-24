import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    // '/' for dev and preview; CI sets VITE_BASE to '/<repo>/' for GitHub Pages
    base: env.VITE_BASE || '/',
    plugins: [react()],
    server: {
      port: 5180,
      proxy: {
        // Dev proxy keeps the API key in the Vite process, out of the browser bundle
        '/api/apish': {
          target: 'https://api.api.sh',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/apish/, ''),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (env.VITE_APISH_KEY) proxyReq.setHeader('x-api-key', env.VITE_APISH_KEY)
            })
          },
        },
      },
    },
  }
})
