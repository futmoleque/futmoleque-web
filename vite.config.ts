import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import { pluginDeSeguranca } from './cabecalhos-de-seguranca.ts'

export default defineConfig(({ mode }) => {
  const urlDaApi = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL ?? 'http://localhost:5000'
  return {
    plugins: [react(), pluginDeSeguranca(urlDaApi)],
    server: { port: 5173, strictPort: true },
    test: { environment: 'jsdom', setupFiles: './src/testes/preparar.ts', testTimeout: 20000 },
  }
})
