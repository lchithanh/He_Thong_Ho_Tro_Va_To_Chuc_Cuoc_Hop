import viTriJsx from './scripts/vi-tri-jsx.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [viTriJsx(), react(), tailwindcss()],
  // Chỉ prebundle JSZip; pdfmake và bộ font được tải động khi người dùng xuất PDF.
  optimizeDeps: { include: ['jszip'] },
  server: {
    proxy: {
      '/ws': {
        target: 'ws://localhost:8080',
        ws: true,
      },
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
