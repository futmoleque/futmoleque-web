import { describe, expect, it } from 'vitest'
import { nomeCurto, notaDoAtributo, notaGeral } from './notas.ts'

describe('notas da cartinha', () => {
  it('cada ponto vale 10 a partir de 40', () => {
    expect(notaDoAtributo(0)).toBe(40)
    expect(notaDoAtributo(5)).toBe(90)
  })

  it('a nota geral é a média dos 7 atributos, arredondada', () => {
    expect(notaGeral({ velocidade: 3, chute: 2, passe: 2, drible: 2, defesa: 3, fisico: 1, folego: 2 })).toBe(61)
    expect(notaGeral(null)).toBe(40)
  })

  it('o nome curto é o primeiro e o último nome', () => {
    expect(nomeCurto('Everlan De Souza Oliveira')).toBe('Everlan Oliveira')
    expect(nomeCurto('Ana')).toBe('Ana')
  })
})
