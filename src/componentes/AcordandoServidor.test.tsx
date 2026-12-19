import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import AcordandoServidor, { ESPERA_ATE_AVISAR } from './AcordandoServidor.tsx'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function simularSaude() {
  let responder = () => {}
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((ok) => (responder = () => ok(new Response('Healthy'))))))
  return () => responder()
}

test('avisa quando a API demora e some quando ela responde', async () => {
  vi.useFakeTimers()
  const responder = simularSaude()
  render(<AcordandoServidor />)

  expect(screen.queryByText('Acordando o servidor')).toBeNull()
  act(() => vi.advanceTimersByTime(ESPERA_ATE_AVISAR))
  expect(screen.getByText('Acordando o servidor')).toBeTruthy()

  await act(async () => responder())
  expect(screen.queryByText('Acordando o servidor')).toBeNull()
})

test('não avisa quando a API responde logo', async () => {
  vi.useFakeTimers()
  const responder = simularSaude()
  render(<AcordandoServidor />)

  await act(async () => responder())
  act(() => vi.advanceTimersByTime(ESPERA_ATE_AVISAR))
  expect(screen.queryByText('Acordando o servidor')).toBeNull()
})
