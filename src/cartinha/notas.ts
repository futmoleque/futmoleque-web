import { ATRIBUTOS, bonusDaPosicao, type Atributos, type ChaveDoAtributo } from '../cadastro/passos.ts'

/** Categoria da cartinha: bronze, prata e ouro vêm das partidas (a API decide); "melhor" é a do melhor da partida. */
export type Categoria = 'bronze' | 'prata' | 'ouro' | 'melhor'

export const ROTULOS_DA_CATEGORIA: Record<Categoria, string> = {
  bronze: 'Bronze',
  prata: 'Prata',
  ouro: 'Ouro',
  melhor: 'Melhor da partida',
}

/*
 * Notas da carta (provisório, até as notas das partidas). O total de um atributo são os pontos do jogador (0 a 5)
 * mais o bônus fixo da posição principal (0 a 3). Nota: 38 e mais 8,7 por ponto do total, arredondada e
 * no máximo 99 (0 vira 38, 3 vira 64, 5 vira 82, 7 ou mais vira 99).
 */
const NOTA_BASE = 38
const NOTA_POR_PONTO = 8.7
const NOTA_MAXIMA = 99

export function notaDoAtributo(pontos: number, chave: ChaveDoAtributo, posicao?: string | null) {
  return Math.min(NOTA_MAXIMA, Math.round(NOTA_BASE + (pontos + bonusDaPosicao(chave, posicao)) * NOTA_POR_PONTO))
}

/** Pontos de cada atributo como número (a API manda null antes do passo 4), com o bônus da posição ao lado. */
export const pontosDos = (atributos: Atributos | null | undefined, posicao?: string | null) =>
  ATRIBUTOS.map(({ chave, sigla, rotulo }) => {
    const pontos = Number(atributos?.[chave] ?? 0)
    const bonus = bonusDaPosicao(chave, posicao)
    return { chave, sigla, rotulo, pontos, bonus, total: pontos + bonus }
  })

/**
 * Nota geral: média ponderada das notas dos 7 atributos, em que o que a posição reforça pesa mais
 * (peso 1 + metade do bônus). Quem põe os pontos no que a posição pede tem geral maior.
 */
export function notaGeral(atributos: Atributos | null | undefined, posicao?: string | null) {
  let soma = 0
  let pesos = 0
  for (const { chave, pontos, bonus } of pontosDos(atributos, posicao)) {
    const peso = 1 + bonus / 2
    soma += notaDoAtributo(pontos, chave, posicao) * peso
    pesos += peso
  }
  return Math.min(NOTA_MAXIMA, Math.round(soma / pesos))
}

/** "Everlan De Souza Oliveira" vira "Everlan Oliveira": primeiro e último nome. */
/** O que a cartinha mostra: o apelido (padrão) ou o nome (primeiro e último); sem apelido, sempre o nome. */
export function textoDaCarta(nome: string, apelido: string | null | undefined, escolha: 'apelido' | 'nome' = 'apelido') {
  const curto = nomeCurto(nome)
  return (escolha === 'apelido' && apelido) || curto || apelido || 'Jogador'
}

export function nomeCurto(nome: string) {
  const partes = nome.split(' ').filter(Boolean)
  return partes.length > 1 ? `${partes[0]} ${partes.at(-1)}` : (partes[0] ?? '')
}
