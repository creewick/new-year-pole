import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // относительные пути: сайт на GitHub Pages лежит не в корне домена
  base: './',
  plugins: [react()],
})
