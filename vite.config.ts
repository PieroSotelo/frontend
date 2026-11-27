import { defineConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/analytics': {
        target: 'http://3.221.12.102:30002',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/analytics/, ''),
      } satisfies ProxyOptions,
      '/api': {
        target: 'http://23.21.64.89:30001',
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          const eventProxy = proxy as unknown as {
            on: (
              event: string,
              listener: (proxyReq: { removeHeader: (name: string) => void }) => void,
            ) => void
          }
          eventProxy.on('proxyReq', (proxyReq) => {
            proxyReq.removeHeader('origin')
          })
        },
      } satisfies ProxyOptions,
    },
  },
})