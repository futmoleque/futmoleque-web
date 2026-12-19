import type { Atributos } from '../cadastro/passos.ts'
import { ATRIBUTOS } from '../cadastro/passos.ts'

/** Categoria da cartinha: bronze, prata e ouro vêm das partidas (a API decide); "melhor" é a do melhor da partida. */
export type Categoria = 'bronze' | 'prata' | 'ouro' | 'melhor'

export const ROTULOS_DA_CATEGORIA: Record<Categoria, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
  melhor: 'Melhor da partida',
}

/** Nota que vai na carta (provisório, até as notas das partidas): 0 ponto vale 40 e cada ponto soma 10, até 90. */
export const notaDoAtributo = (pontos: number) => 40 + pontos * 10

/** Pontos de cada atributo como número (a API manda null antes do passo 4). */
export const pontosDos = (atributos: Atributos | null | undefined) =>
  ATRIBUTOS.map(({ chave, sigla, rotulo }) => ({ chave, sigla, rotulo, pontos: Number(atributos?.[chave] ?? 0) }))

/** Nota geral: a média das notas dos 7 atributos, arredondada. */
export function notaGeral(atributos: Atributos | null | undefined) {
  const notas = pontosDos(atributos).map(({ pontos }) => notaDoAtributo(pontos))
  return Math.round(notas.reduce((soma, nota) => soma + nota, 0) / notas.length)
}

/** "Everlan De Souza Oliveira" vira "Everlan Oliveira": primeiro e último nome. */
export function nomeCurto(nome: string) {
  const partes = nome.split(' ').filter(Boolean)
  return partes.length > 1 ? `${partes[0]} ${partes.at(-1)}` : (partes[0] ?? '')
}
