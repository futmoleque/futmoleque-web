import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { recuperarEstilo } from './recuperarEstilo.ts'

/** Como no Edge: com 404 a folha existe, mas ler as regras dá SecurityError. */
const folhaComErro = {
  get cssRules() {
    throw new DOMException('sem acesso', 'SecurityError')
  },
}

function comFolha(carregou: boolean) {
  const folha = document.createElement('link')
  folha.rel = 'stylesheet'
  folha.setAttribute('href', '/assets/index.css')
  Object.defineProperty(folha, 'sheet', { value: carregou ? { cssRules: [{}] } : folhaComErro })
  document.head.replaceChildren(folha)
}

/** Abre a página e deixa passar a espera; diz se ela recarregou. */
function abrir() {
  const recarregar = vi.fn()
  recuperarEstilo(recarregar)
  vi.advanceTimersByTime(3000)
  return recarregar.mock.calls.length === 1
}

beforeEach(() => {
  vi.useFakeTimers()
  sessionStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  document.head.replaceChildren()
})

test('com o CSS carregado, não recarrega', () => {
  comFolha(true)
  expect(abrir()).toBe(false)
})

test('sem o CSS, recarrega no máximo 3 vezes', () => {
  comFolha(false)
  expect([abrir(), abrir(), abrir(), abrir()]).toEqual([true, true, true, false])
})

test('quando o CSS volta, a conta recomeça', () => {
  comFolha(false)
  abrir()
  abrir()
  abrir()
  comFolha(true)
  abrir()
  comFolha(false)
  expect(abrir()).toBe(true)
})
