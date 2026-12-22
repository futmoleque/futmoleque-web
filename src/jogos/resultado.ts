import type { NumeroDaCarta } from '../cartinha/MolduraDaCarta.tsx'
import type { NomeDoIcone } from '../componentes/Icone.tsx'
import type { CartaDoInicio, RankingDoAno, Resultado } from './api.ts'
import { formatarNota } from './avaliacao.ts'
import { ESTATISTICAS } from './sumula.ts'

type ChaveDoDestaque = keyof Resultado['destaques']
export type Rankings = RankingDoAno['rankings']
export type ChaveDoRanking = keyof Rankings
export type LinhaDoRanking = Rankings['nota'][number]

/** As listas do ranking, na ordem das abas. */
export const RANKINGS: { chave: ChaveDoRanking; titulo: string }[] = [
  { chave: 'nota', titulo: 'Nota' },
  ...ESTATISTICAS.map(({ chave, titulo }) => ({ chave, titulo })),
]

export const tituloDoRanking = (chave: ChaveDoRanking) => RANKINGS.find((ranking) => ranking.chave === chave)!.titulo

/** Valor de uma lista: a nota com uma casa ("9,0"); as estatísticas, inteiras. */
export const valorDoRanking = (chave: ChaveDoRanking, valor: number | string) => (chave === 'nota' ? formatarNota(valor) : String(Number(valor)))

const SIGLAS: Record<Exclude<ChaveDoRanking, 'nota'>, string> = { gols: 'GOL', assistencias: 'AST', defesas: 'DEF', desarmes: 'DES' }

/** Os quatro números do período, com as siglas da carta. */
export const numerosDas = (estatisticas: CartaDoInicio['estatisticas']): NumeroDaCarta[] =>
  ESTATISTICAS.map(({ chave }) => ({ sigla: SIGLAS[chave], valor: Number(estatisticas?.[chave] ?? 0) }))

/** Os quatro números de um jogador nas listas; fora de uma lista é 0. */
export const numerosDaCarta = (rankings: Rankings, usuarioId: string) => {
  const valorEm = (chave: Exclude<ChaveDoRanking, 'nota'>) => rankings[chave].find((linha) => linha.usuarioId === usuarioId)?.valor ?? 0
  return numerosDas({ gols: valorEm('gols'), assistencias: valorEm('assistencias'), defesas: valorEm('defesas'), desarmes: valorEm('desarmes') })
}

/** "nota 9,0", "1 gol", "3 gols". */
function valorPorExtenso(chave: ChaveDoRanking, valor: number | string) {
  const estatistica = ESTATISTICAS.find((item) => item.chave === chave)
  if (!estatistica) return `nota ${formatarNota(valor)}`
  const numero = Number(valor)
  return `${numero} ${numero === 1 ? estatistica.singular : estatistica.titulo.toLowerCase()}`
}

/** Os destaques da partida, na ordem em que passam na tela; `ranking` diz de que lista vem o valor. */
const DESTAQUES: { chave: ChaveDoDestaque; titulo: string; ranking: ChaveDoRanking; icone: NomeDoIcone }[] = [
  { chave: 'paredao', titulo: 'Paredão', ranking: 'defesas', icone: 'defesas' },
  { chave: 'xerife', titulo: 'Xerife', ranking: 'desarmes', icone: 'desarmes' },
  { chave: 'artilheiro', titulo: 'Artilheiro', ranking: 'gols', icone: 'gols' },
  { chave: 'garcom', titulo: 'Garçom', ranking: 'assistencias', icone: 'assistencias' },
  { chave: 'melhorDaPartida', titulo: 'Melhor da partida', ranking: 'nota', icone: 'coroa' },
  { chave: 'bolaBucha', titulo: 'Bola Bucha', ranking: 'nota', icone: 'negativa' },
]

type Premio = CartaDoInicio['premios'][number]['premio']

/** Título e ícone de um prêmio da carta da home. */
export function rotuloDoPremio(premio: Premio): { titulo: string; icone: NomeDoIcone; ranking: ChaveDoRanking } {
  if (premio === 'melhorDoMes') return { titulo: 'Melhor do mês', icone: 'coroa', ranking: 'nota' }
  return DESTAQUES.find(({ chave }) => chave === premio)!
}

/** Só os destaques que existem (a API manda nulo quando ninguém levou). */
export const destaquesPresentes = (destaques: Resultado['destaques']) =>
  DESTAQUES.flatMap((destaque) => {
    const quem = destaques[destaque.chave]
    return quem ? [{ ...destaque, quem, porExtenso: valorPorExtenso(destaque.ranking, quem.valor) }] : []
  })

export type DestaquePresente = ReturnType<typeof destaquesPresentes>[number]

/** Texto para o grupo: um destaque por linha e o link dos resultados. */
export const textoDosDestaques = (nomeDoJogo: string, destaques: DestaquePresente[], link: string) =>
  [`Destaques de ${nomeDoJogo}`, '', ...destaques.map(({ titulo, quem, porExtenso }) => `${titulo}: ${quem.nome} (${porExtenso})`), '', link].join('\n')

