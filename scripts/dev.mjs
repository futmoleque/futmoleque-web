// npm run dev: sobe a API (clone futmoleque-api ao lado deste), e a API sobe o Vite desta pasta.
// Um só responsável pelo Vite, a API: se ela ou o Vite param, os dois param (no Windows, mesmo se a API morrer de repente).
// A API recebe o PID deste script e para junto se ele morrer, então nenhum processo fica órfão.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const projetoDaApi = resolve(raiz, '../futmoleque-api/src/FutMoleque.Api')

if (!existsSync(projetoDaApi)) {
  console.error(`Clone o futmoleque-api ao lado do futmoleque-web (não achei ${projetoDaApi}).`)
  process.exit(1)
}

const api = spawn('dotnet', ['run', '--project', projetoDaApi], {
  cwd: raiz,
  stdio: 'inherit',
  env: {
    ...process.env,
    Front__IniciarJunto: 'true',
    Front__Pasta: raiz,
    Front__PararJuntoComPid: String(process.pid),
  },
})

api.on('error', (erro) => {
  console.error(`\n[api] não iniciou: ${erro.message}`)
  process.exit(1)
})
api.on('exit', (codigo) => {
  process.exitCode = codigo ?? 1
})

// Ctrl+C chega à API e ao Vite também: espera a API terminar de parar antes de sair.
process.on('SIGINT', () => {})
