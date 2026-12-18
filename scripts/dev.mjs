// npm run dev: sobe a API (clone futmoleque-api ao lado deste) e o Vite juntos.
// Se um dos dois parar, por erro ou não, o outro para também e o erro aparece no fim.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const projetoDaApi = resolve(raiz, '../futmoleque-api/src/FutMoleque.Api')

if (!existsSync(projetoDaApi)) {
  console.error(`Clone o futmoleque-api ao lado do futmoleque-web (não achei ${projetoDaApi}).`)
  process.exit(1)
}

const processos = [
  // Front__IniciarJunto=false: aqui quem sobe o Vite é este script, não a API.
  iniciar('api', 'dotnet', ['run', '--project', projetoDaApi], { Front__IniciarJunto: 'false' }),
  iniciar('web', process.execPath, [resolve(raiz, 'node_modules/vite/bin/vite.js'), ...process.argv.slice(2)]),
]
let encerrando = false

process.on('SIGINT', () => encerrar(0))
process.on('SIGTERM', () => encerrar(0))

function iniciar(nome, comando, argumentos, ambiente = {}) {
  const processo = spawn(comando, argumentos, { cwd: raiz, stdio: 'inherit', env: { ...process.env, ...ambiente } })
  processo.on('error', (erro) => {
    console.error(`\n[${nome}] não iniciou: ${erro.message}`)
    encerrar(1)
  })
  processo.on('exit', (codigo, sinal) => {
    if (encerrando) return
    console.error(`\n[${nome}] parou (${codigo ?? sinal}). Parando os dois: corrija o erro acima e rode de novo.`)
    encerrar(codigo || 1)
  })
  return processo
}

function encerrar(codigo) {
  if (encerrando) return
  encerrando = true
  processos.forEach(parar)
  process.exitCode = codigo
}

function parar(processo) {
  if (processo.exitCode !== null || processo.signalCode !== null || !processo.pid) return
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(processo.pid), '/t', '/f'], { stdio: 'ignore' })
  } else {
    processo.kill('SIGTERM')
  }
}
