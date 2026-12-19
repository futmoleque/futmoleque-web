import { describe, expect, it } from 'vitest'
import { ATRIBUTOS } from '../cadastro/passos.ts'
import { nomeCurto, notaDoAtributo, notaGeral } from './notas.ts'

const ALA = { velocidade: 3, chute: 2, passe: 2, drible: 2, defesa: 3, fisico: 1, folego: 2 }

describe('notas da cartinha', () => {
  it('cada ponto vale 11,4 a partir de 38, mais o ajuste da posição', () => {
    expect(notaDoAtributo(0, 'velocidade')).toBe(38)
    expect(notaDoAtributo(3, 'velocidade')).toBe(72)
    expect(notaDoAtributo(3, 'velocidade', 'ALA')).toBe(76)
    expect(notaDoAtributo(3, 'defesa', 'ALA')).toBe(71)
  })

  it('nunca passa de 99, nem com 5 pontos no que a posição usa', () => {
    const posicoes = ['GOL', 'ZAG', 'ALA', 'VOL', 'MEI', 'ATA']
    const notas = posicoes.flatMap((posicao) => ATRIBUTOS.map(({ chave }) => notaDoAtributo(5, chave, posicao)))
    expect(Math.max(...notas)).toBe(99)
  })

  it('a nota geral pesa mais o que a posição usa', () => {
    expect(notaGeral(ALA, 'ALA')).toBe(66)
    expect(notaGeral(ALA, 'ATA')).toBeLessThan(66)
    expect(notaGeral(null)).toBe(38)
  })

  it('o nome curto é o primeiro e o último nome', () => {
    expect(nomeCurto('Everlan De Souza Oliveira')).toBe('Everlan Oliveira')
    expect(nomeCurto('Ana')).toBe('Ana')
  })
})
