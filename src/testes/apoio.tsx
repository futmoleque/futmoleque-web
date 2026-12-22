import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, vi } from 'vitest'
import App from '../App.tsx'

type Resposta = { status: number; corpo?: unknown; cabecalhos?: Record<string, string> }

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

/** Abre o app na rota, com um QueryClient novo e sem novas tentativas. */
export function abrir(rota: string) {
  const consultas = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  render(
    <QueryClientProvider client={consultas}>
      <MemoryRouter initialEntries={[rota]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

/** Troca o fetch por respostas fixas por "MÉTODO /rota" e devolve os pedidos feitos. */
export function simularApi(respostas: Record<string, Resposta>) {
  const pedidos: Request[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (pedido: Request) => {
      pedidos.push(pedido.clone())
      const resposta = respostas[`${pedido.method} ${new URL(pedido.url).pathname}`] ?? { status: 404 }
      const corpo = resposta.corpo === undefined ? null : JSON.stringify(resposta.corpo)
      return new Response(corpo, { status: resposta.status, headers: { 'Content-Type': 'application/json', ...resposta.cabecalhos } })
    }),
  )
  return pedidos
}

export function preencher(rotulo: RegExp | string, valor: string) {
  fireEvent.change(screen.getByLabelText(rotulo), { target: { value: valor } })
}

export function clicar(nome: string) {
  fireEvent.click(screen.getByRole('button', { name: nome }))
}
