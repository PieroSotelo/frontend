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
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/analytics/, ''),
      } satisfies ProxyOptions,
      '/api': {
        target: 'http://localhost:8081',
        changeOrigin: true,
        secure: false,
      } satisfies ProxyOptions,
    },
  },
})