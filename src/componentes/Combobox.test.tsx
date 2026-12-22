import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, it } from 'vitest'
import Combobox from './Combobox.tsx'

const opcoes = ['00', '05', '10'].map((valor) => ({ valor, rotulo: valor }))

function MinutoDentroDoRotulo() {
  const [valor, setValor] = useState('00')
  return (
    <label>
      Minuto
      <Combobox id="minuto" name="minuto" opcoes={opcoes} valor={valor} aoEscolher={setValor} />
    </label>
  )
}

it('dentro de um rótulo, a lista fecha ao escolher e abre de novo ao clicar', () => {
  render(<MinutoDentroDoRotulo />)
  const campo = screen.getByRole<HTMLInputElement>('combobox')
  fireEvent.click(campo)
  // false = clique cancelado: no navegador, o rótulo não o repassa ao campo (o que reabria a lista).
  expect(fireEvent.click(screen.getByRole('option', { name: '05' }))).toBe(false)
  expect(campo.value).toBe('05')
  expect(screen.queryByRole('listbox')).toBeNull()

  fireEvent.click(campo)
  expect(screen.getByRole('listbox')).toBeTruthy()
})
