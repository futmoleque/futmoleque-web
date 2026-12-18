import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.tsx'

function renderizarEm(rota: string) {
  render(
    <MemoryRouter initialEntries={[rota]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App', () => {
  afterEach(cleanup)

  it('mostra a página inicial dentro do layout', () => {
    renderizarEm('/')
    expect(screen.getByRole('link', { name: 'FutMoleque' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('pelada')
  })

  it('mostra a página de rota não encontrada', () => {
    renderizarEm('/nao-existe')
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeDefined()
  })
})
