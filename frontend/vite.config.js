import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// In development the API runs on :4000; the proxy keeps requests same-origin,
// so the httpOnly refresh cookie works exactly as behind nginx in production.
export default defineConfig({
  plugins: [react()],
  // OneDrive turns synced files into reparse points that the bundler follows like symlinks
  // and then fails to resolve; keeping the original paths avoids that. No effect elsewhere.
  resolve: { preserveSymlinks: true },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
})
