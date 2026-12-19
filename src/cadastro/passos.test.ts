import { describe, expect, it } from 'vitest'
import { limitarAtributo } from './passos.ts'

describe('atributos', () => {
  const valores = { velocidade: 4, chute: 3, passe: 0, drible: 0, defesa: 0, fisico: 0 }

  it('não deixa a soma passar de 10', () => {
    expect(limitarAtributo(valores, 'passe', 5)).toBe(3)
    expect(limitarAtributo(valores, 'velocidade', 7)).toBe(7)
  })

  it('aceita 10 num só atributo e não aceita negativo', () => {
    expect(limitarAtributo({ ...valores, velocidade: 0, chute: 0 }, 'fisico', 10)).toBe(10)
    expect(limitarAtributo(valores, 'passe', -1)).toBe(0)
  })
})
