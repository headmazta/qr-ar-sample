import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    allowedHosts: ['myesha-breezelike-luisa.ngrok-free.dev'],
  },
  preview: {
    host: true,
    port: 3000,
  },
  optimizeDeps: {
    exclude: ['mind-ar'],
  },
})
