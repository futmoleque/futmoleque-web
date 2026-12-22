import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Carrossel from './Carrossel.tsx'

const ITENS = ['Ana', 'Bruno', 'Caio'].map((nome) => ({ id: nome, rotulo: nome, conteudo: <button type="button">Carta de {nome}</button> }))

function Exemplo() {
  const [indice, setIndice] = useState(0)
  return <Carrossel rotulo="Jogadores" itens={ITENS} indice={indice} aoMudar={setIndice} />
}

const atual = () => screen.getByText(/, \d de 3$/).textContent
const janela = () => screen.getByText('Carta de Ana').closest('.carrossel__janela')!
const arrastar = (de: number, ate: number) => {
  // O ponteiro de mentira não existe para o navegador, que recusaria a captura.
  vi.spyOn(janela(), 'setPointerCapture').mockReturnValue()
  fireEvent.pointerDown(janela(), { button: 0, clientX: de })
  fireEvent.pointerMove(janela(), { clientX: ate })
  fireEvent.pointerUp(janela(), { clientX: ate })
}

describe('carrossel', () => {
  afterEach(cleanup)

  it('setas da tela: vai, volta e trava nas pontas', () => {
    render(<Exemplo />)
    expect(atual()).toBe('Ana, 1 de 3')
    expect(screen.getByRole('button', { name: 'Anterior' })).toHaveProperty('disabled', true)

    fireEvent.click(screen.getByRole('button', { name: 'Próximo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Próximo' }))
    expect(atual()).toBe('Caio, 3 de 3')
    expect(screen.getByRole('button', { name: 'Próximo' })).toHaveProperty('disabled', true)
    // Só o item da vez pode ser usado.
    expect(screen.queryByRole('button', { name: 'Carta de Ana' })).toBeNull()
  })

  it('teclado', () => {
    render(<Exemplo />)
    const carrossel = screen.getByRole('group', { name: 'Jogadores' })
    fireEvent.keyDown(carrossel, { key: 'ArrowRight' })
    expect(atual()).toBe('Bruno, 2 de 3')
    fireEvent.keyDown(carrossel, { key: 'ArrowLeft' })
    fireEvent.keyDown(carrossel, { key: 'ArrowLeft' })
    expect(atual()).toBe('Ana, 1 de 3')
  })

  it('arrastar para a esquerda avança; um arrasto curto volta ao lugar', () => {
    render(<Exemplo />)
    arrastar(200, 170)
    expect(atual()).toBe('Ana, 1 de 3')
    arrastar(200, 90)
    expect(atual()).toBe('Bruno, 2 de 3')
    arrastar(90, 200)
    expect(atual()).toBe('Ana, 1 de 3')
  })
})
