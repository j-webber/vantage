import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The proxy means React can call fetch('/api/analyze') in development
// and Vite forwards it to Express on 3001 — no CORS configuration needed.
// In a future deployment, a real reverse proxy (nginx, etc.) replaces this.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
