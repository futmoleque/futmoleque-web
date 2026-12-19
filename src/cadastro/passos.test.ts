import { describe, expect, it } from 'vitest'
import { comBonus, limitarAtributo, textoDoBonus } from './passos.ts'

describe('atributos', () => {
  const valores = { velocidade: 5, chute: 5, passe: 3, drible: 0, defesa: 0, fisico: 0, folego: 0 }

  it('não deixa a soma passar de 15', () => {
    expect(limitarAtributo(valores, 'drible', 4)).toBe(2)
    expect(limitarAtributo(valores, 'passe', 4)).toBe(4)
  })

  it('não passa de 5 num atributo e não aceita negativo', () => {
    expect(limitarAtributo({ ...valores, velocidade: 0 }, 'fisico', 7)).toBe(5)
    expect(limitarAtributo(valores, 'passe', -1)).toBe(0)
  })
})

describe('bônus da posição', () => {
  it('soma os pontos fixos da posição principal, que o jogador não tira', () => {
    const zerados = { velocidade: 0, chute: 0, passe: 0, drible: 0, defesa: 0, fisico: 0, folego: 0 }
    expect(comBonus(zerados, 'ZAG')).toEqual({ ...zerados, defesa: 2, folego: 1, fisico: 1 })
    expect(comBonus(zerados, 'GOL')).toEqual({ ...zerados, folego: 3, chute: 1, defesa: 1 })
    expect(textoDoBonus('ALA')).toBe('+2 VEL, +2 FOL')
  })
})
