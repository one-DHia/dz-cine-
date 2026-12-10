import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const tmdbKey =
    env.VITE_TMDB_API_KEY ||
    env.TMDB_KEY ||
    env.TMDB_API_KEY ||
    process.env.VITE_TMDB_API_KEY ||
    process.env.TMDB_KEY ||
    process.env.TMDB_API_KEY ||
    ''

  return {
    base: '/',
    plugins: [react()],
    define: {
      'import.meta.env.VITE_TMDB_API_KEY': JSON.stringify(tmdbKey),
    },
  }
})
