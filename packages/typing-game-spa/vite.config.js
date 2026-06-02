import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../../plugins/typing-master/assets/dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        entryFileNames: 'typing-game.js',
        assetFileNames: 'typing-game.css',
      }
    }
  }
})
