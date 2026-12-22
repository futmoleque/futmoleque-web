import type { Jogo } from './api.ts'
import { separarJogadores } from './detalhes.ts'

/** Separar times: de 2 a 6, com o número (1 a 6) mostrado como letra. */
export const MINIMO_DE_TIMES = 2
export const MAXIMO_DE_TIMES = 6

/** O número do time de cada jogador, por id; quem não está aqui está sem time. */
export type TimePorJogador = Record<string, number>

export const nomeDoTime = (numero: number) => `Time ${String.fromCharCode(64 + numero)}`

export const SEM_TIME = 'Sem time'

/** Quantos times dá para ter com esses confirmados (nunca mais times que jogadores). */
export const maximoDeTimes = (confirmados: number) => Math.min(MAXIMO_DE_TIMES, Math.max(MINIMO_DE_TIMES, confirmados))

/** Confirmados ÷ jogadores por lado: 18 no 6x6 são 3 times; no mínimo 2. */
export function quantidadeSugerida(confirmados: number, porLado: number) {
  const times = porLado > 0 ? Math.round(confirmados / porLado) : MINIMO_DE_TIMES
  return Math.min(maximoDeTimes(confirmados), Math.max(MINIMO_DE_TIMES, times))
}

type ComTime = { time: number | string | null }

const numeroDoTime = ({ time }: ComTime) => (time === null ? null : Number(time))

type GrupoDoTime<T> = { titulo: string; itens: T[] }

/** Time A, Time B... (só os que têm alguém) e, por último, quem está sem time. Sem times salvos: nulo. */
export function agruparPorTime<T extends ComTime>(itens: T[]): GrupoDoTime<T>[] | null {
  if (itens.every((item) => item.time === null)) return null
  const grupos = Array.from({ length: MAXIMO_DE_TIMES }, (_, i) => ({ titulo: nomeDoTime(i + 1), itens: itens.filter((item) => numeroDoTime(item) === i + 1) }))
  return [...grupos, { titulo: SEM_TIME, itens: itens.filter((item) => item.time === null) }].filter((grupo) => grupo.itens.length)
}

/** Os times já salvos do jogo. */
export function timesDoJogo(jogadores: Jogo['jogadores']): TimePorJogador {
  return Object.fromEntries(jogadores.flatMap((jogador) => (jogador.time === null ? [] : [[jogador.id, Number(jogador.time)]])))
}

/** O sorteio da API (ainda não gravado), por jogador. */
export const timesDoSorteio = (times: { numero: number | string; jogadores: string[] }[]): TimePorJogador =>
  Object.fromEntries(times.flatMap(({ numero, jogadores }) => jogadores.map((id) => [id, Number(numero)])))

/** O corpo de PUT /times: a ordem da lista é o número do time; ninguém em time nenhum manda a lista vazia, que desfaz. */
export function corpoDosTimes(times: TimePorJogador, quantidade: number, confirmados: string[]) {
  const listas = Array.from({ length: quantidade }, (_, i) => ({ jogadores: confirmados.filter((id) => times[id] === i + 1) }))
  return { times: listas.some((lista) => lista.jogadores.length) ? listas : [] }
}

/** Os times para o grupo da pelada: cada um com os seus jogadores. */
export function textoDosTimes(jogo: Pick<Jogo, 'dados' | 'jogadores'>, link: string) {
  const grupos = agruparPorTime(separarJogadores(jogo.jogadores).confirmados) ?? []
  const blocos = grupos.map(({ titulo, itens }) => [`${titulo} (${itens.length})`, ...itens.map(({ nome }) => `• ${nome}`)].join('\n'))
  return [`⚽ ${jogo.dados.nome}`, ...blocos, link].join('\n\n')
}
