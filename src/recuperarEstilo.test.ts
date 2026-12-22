import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { recuperarEstilo } from './recuperarEstilo.ts'

function comFolha(carregou: boolean) {
  const folha = document.createElement('link')
  folha.rel = 'stylesheet'
  Object.defineProperty(folha, 'sheet', { value: carregou ? {} : null })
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
