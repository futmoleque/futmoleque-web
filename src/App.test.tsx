import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir } from './testes/apoio.tsx'

describe('App', () => {
  it('mostra a página inicial dentro do layout', () => {
    abrir('/')
    expect(screen.getByRole('link', { name: 'FutMoleque' })).toBeDefined()
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('pelada')
  })

  it('mostra a página de rota não encontrada', () => {
    abrir('/nao-existe')
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeDefined()
  })
})
