import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Os pedidos a /api são reencaminhados para o backend Express.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
