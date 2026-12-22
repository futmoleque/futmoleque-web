import type { Resultado } from './api.ts'
import { formatarNota } from './avaliacao.ts'
import { ESTATISTICAS, type ChaveDaEstatistica } from './sumula.ts'

type ChaveDoDestaque = keyof Resultado['destaques']
export type ChaveDoRanking = keyof Resultado['rankings']

/** "1 gol", "3 gols", "2 assistências". */
function contagem(chave: ChaveDaEstatistica, valor: number | string) {
  const estatistica = ESTATISTICAS.find((item) => item.chave === chave)!
  const numero = Number(valor)
  return `${numero} ${numero === 1 ? estatistica.singular : estatistica.titulo.toLowerCase()}`
}

const nota = (valor: number | string) => `Nota ${formatarNota(valor)}`

/**
 * Os destaques da partida, na ordem da tela. O Melhor da partida tem a carta inform (preta com detalhes dourados);
 * a Bola Bucha (menor nota) é de resenha.
 */
export const DESTAQUES: { chave: ChaveDoDestaque; titulo: string; legenda: string; tom?: 'inform' | 'bucha'; valor: (valor: number | string) => string }[] = [
  { chave: 'melhorDaPartida', titulo: 'Melhor da partida', legenda: 'Maior nota', tom: 'inform', valor: nota },
  { chave: 'artilheiro', titulo: 'Artilheiro', legenda: 'Mais gols', valor: (valor) => contagem('gols', valor) },
  { chave: 'garcom', titulo: 'Garçom', legenda: 'Mais assistências', valor: (valor) => contagem('assistencias', valor) },
  { chave: 'paredao', titulo: 'Paredão', legenda: 'Mais defesas', valor: (valor) => contagem('defesas', valor) },
  { chave: 'xerife', titulo: 'Xerife', legenda: 'Mais desarmes', valor: (valor) => contagem('desarmes', valor) },
  { chave: 'bolaBucha', titulo: 'Bola Bucha', legenda: 'O pior da partida · é resenha!', tom: 'bucha', valor: nota },
]

/** As listas do ranking, na ordem do seletor. */
export const RANKINGS: { chave: ChaveDoRanking; titulo: string }[] = [
  { chave: 'nota', titulo: 'Nota' },
  ...ESTATISTICAS.map(({ chave, titulo }) => ({ chave, titulo })),
]

/** Valor de uma linha do ranking: a nota com uma casa ("9,0"); as estatísticas, inteiras. */
export const valorDoRanking = (chave: ChaveDoRanking, valor: number | string) => (chave === 'nota' ? formatarNota(valor) : String(Number(valor)))

/** Pódio (os 3 primeiros) e o resto da lista. */
export function separarPodio<T>(linhas: T[]) {
  return { podio: linhas.slice(0, 3), resto: linhas.slice(3) }
}
