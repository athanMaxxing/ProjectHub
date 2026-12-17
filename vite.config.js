import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://athanmaxxing.github.io/ProjectHub/
export default defineConfig({
  base: '/ProjectHub/',
  plugins: [react()],
})
