import { describe, expect, it } from 'vitest'
import { ATRIBUTOS } from '../cadastro/passos.ts'
import { nomeCurto, notaDoAtributo, notaGeral, textoDaCarta } from './notas.ts'

const ALA = { velocidade: 3, chute: 2, passe: 2, drible: 2, defesa: 3, fisico: 1, folego: 2 }

describe('nome na carta', () => {
  it('mostra o apelido por padrão, o nome (primeiro e último) quando escolhido e o nome sem apelido', () => {
    expect(textoDaCarta('Everlan de Oliveira', 'VV')).toBe('VV')
    expect(textoDaCarta('Everlan de Oliveira', 'VV', 'nome')).toBe('Everlan Oliveira')
    expect(textoDaCarta('Everlan de Oliveira', null, 'apelido')).toBe('Everlan Oliveira')
    expect(textoDaCarta('', '')).toBe('Jogador')
  })
})

describe('notas da cartinha', () => {
  it('cada ponto vale 8,7 a partir de 38, com o bônus fixo da posição somado aos pontos', () => {
    expect(notaDoAtributo(0, 'velocidade')).toBe(38)
    expect(notaDoAtributo(3, 'velocidade')).toBe(64)
    expect(notaDoAtributo(3, 'velocidade', 'ALA')).toBe(82)
    expect(notaDoAtributo(3, 'defesa', 'ALA')).toBe(64)
  })

  it('nunca passa de 99, nem com 5 pontos e o bônus da posição', () => {
    const posicoes = ['GOL', 'ZAG', 'ALA', 'VOL', 'MEI', 'ATA']
    const notas = posicoes.flatMap((posicao) => ATRIBUTOS.map(({ chave }) => notaDoAtributo(5, chave, posicao)))
    expect(Math.max(...notas)).toBe(99)
  })

  it('a nota geral pesa mais o que a posição usa', () => {
    expect(notaGeral(ALA, 'ALA')).toBe(65)
    expect(notaGeral(ALA, 'ATA')).toBe(63)
    expect(notaGeral(null)).toBe(38)
  })

  it('o nome curto é o primeiro e o último nome', () => {
    expect(nomeCurto('Everlan De Souza Oliveira')).toBe('Everlan Oliveira')
    expect(nomeCurto('Ana')).toBe('Ana')
  })
})
