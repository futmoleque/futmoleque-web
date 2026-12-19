import { ATRIBUTOS, type Atributos, type ChaveDoAtributo, type Posicao } from '../cadastro/passos.ts'

/** Categoria da cartinha: bronze, prata e ouro vêm das partidas (a API decide); "melhor" é a do melhor da partida. */
export type Categoria = 'bronze' | 'prata' | 'ouro' | 'melhor'

export const ROTULOS_DA_CATEGORIA: Record<Categoria, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
  melhor: 'Melhor da partida',
}

/*
 * Notas da carta (provisório, até as notas das partidas), de 0 a 5 pontos para uma nota de no máximo 99:
 * base de 38 e 11,4 por ponto (0 vira 38, 5 vira 95), mais o ajuste da posição principal (de -3 a +4),
 * que puxa para cima o que a posição usa e para baixo o que ela não usa. Nunca passa de 99.
 */
const NOTA_BASE = 38
const NOTA_POR_PONTO = 11.4
const NOTA_MAXIMA = 99
const NOTA_MINIMA = 30

const AJUSTES_DA_POSICAO: Record<Posicao, Partial<Record<ChaveDoAtributo, number>>> = {
  GOL: { defesa: 4, fisico: 3, passe: 1, chute: -2, drible: -3 },
  ZAG: { defesa: 4, fisico: 3, folego: 1, chute: -2, drible: -2 },
  ALA: { velocidade: 4, folego: 3, passe: 1, chute: -1, defesa: -1 },
  VOL: { defesa: 3, passe: 3, folego: 2, drible: -1, chute: -1 },
  MEI: { passe: 4, drible: 3, chute: 1, defesa: -2 },
  ATA: { chute: 4, velocidade: 2, drible: 2, defesa: -3 },
}

const ajuste = (chave: ChaveDoAtributo, posicao?: string | null) => AJUSTES_DA_POSICAO[posicao as Posicao]?.[chave] ?? 0

export function notaDoAtributo(pontos: number, chave: ChaveDoAtributo, posicao?: string | null) {
  const nota = Math.round(NOTA_BASE + pontos * NOTA_POR_PONTO + ajuste(chave, posicao))
  return Math.min(NOTA_MAXIMA, Math.max(NOTA_MINIMA, nota))
}

/** Pontos de cada atributo como número (a API manda null antes do passo 4). */
export const pontosDos = (atributos: Atributos | null | undefined) =>
  ATRIBUTOS.map(({ chave, sigla, rotulo }) => ({ chave, sigla, rotulo, pontos: Number(atributos?.[chave] ?? 0) }))

/**
 * Nota geral: média ponderada das notas dos 7 atributos, em que o que a posição usa pesa mais
 * (peso 1 + metade do ajuste positivo). Quem põe os pontos no que a posição pede tem geral maior.
 */
export function notaGeral(atributos: Atributos | null | undefined, posicao?: string | null) {
  let soma = 0
  let pesos = 0
  for (const { chave, pontos } of pontosDos(atributos)) {
    const peso = 1 + Math.max(0, ajuste(chave, posicao)) / 2
    soma += notaDoAtributo(pontos, chave, posicao) * peso
    pesos += peso
  }
  return Math.min(NOTA_MAXIMA, Math.round(soma / pesos))
}

/** "Everlan De Souza Oliveira" vira "Everlan Oliveira": primeiro e último nome. */
export function nomeCurto(nome: string) {
  const partes = nome.split(' ').filter(Boolean)
  return partes.length > 1 ? `${partes[0]} ${partes.at(-1)}` : (partes[0] ?? '')
}
