import { ErroDaApi } from '../api/cliente.ts'
import type { EstatisticaDoJogador, JogadorNoJogo } from './api.ts'

/** As quatro estatísticas da súmula, na ordem da tela. */
export const ESTATISTICAS = [
  { chave: 'gols', titulo: 'Gols', curto: 'Gols', singular: 'gol', meus: 'Meus gols' },
  { chave: 'assistencias', titulo: 'Assistências', curto: 'Assist.', singular: 'assistência', meus: 'Minhas assistências' },
  { chave: 'defesas', titulo: 'Defesas', curto: 'Def.', singular: 'defesa', meus: 'Minhas defesas' },
  { chave: 'desarmes', titulo: 'Desarmes', curto: 'Des.', singular: 'desarme', meus: 'Meus desarmes' },
] as const

export type ChaveDaEstatistica = (typeof ESTATISTICAS)[number]['chave']
export type Valores = Record<ChaveDaEstatistica, number>
type QuemJogou = Pick<EstatisticaDoJogador, 'usuarioId' | 'nome' | 'nomeCompleto' | 'fotoAtualizadaEm' | 'posicao' | 'avaliou' | 'semConta' | 'time'>
export type LinhaDaSumula = Valores & QuemJogou

/** Cada estatística vai de 0 a 30. */
export const MINIMO = 0
export const MAXIMO = 30

export const limitar = (valor: number) => Math.min(MAXIMO, Math.max(MINIMO, valor))

/** Os quatro valores de uma linha (a API manda int32 que pode vir como texto). */
export const valoresDe = (linha: Record<ChaveDaEstatistica, number | string>): Valores => ({
  gols: Number(linha.gols),
  assistencias: Number(linha.assistencias),
  defesas: Number(linha.defesas),
  desarmes: Number(linha.desarmes),
})

const ZERADO: Valores = { gols: 0, assistencias: 0, defesas: 0, desarmes: 0 }

/**
 * Linhas da súmula: os confirmados do jogo (zerados até o primeiro lançamento) mais quem já está na súmula,
 * com os toques ainda não gravados por cima (atualização otimista).
 */
export function linhasDaSumula(
  confirmados: Omit<JogadorNoJogo, 'origem' | 'resposta' | 'posicaoNaEspera' | 'administrador'>[],
  sumula: EstatisticaDoJogador[],
  pendentes: Record<string, Valores> = {},
): LinhaDaSumula[] {
  const daApi = new Map(sumula.map((linha) => [linha.usuarioId, linha]))
  const linhas: LinhaDaSumula[] = confirmados.map(({ id, nome, nomeCompleto, fotoAtualizadaEm, posicao, semConta, time }) => {
    const lancada = daApi.get(id)
    return { usuarioId: id, nome, nomeCompleto, fotoAtualizadaEm, posicao, semConta, time, avaliou: lancada?.avaliou ?? false, ...(lancada ? valoresDe(lancada) : ZERADO) }
  })
  const jaListados = new Set(linhas.map((linha) => linha.usuarioId))
  for (const linha of sumula) if (!jaListados.has(linha.usuarioId)) linhas.push({ ...linha, ...valoresDe(linha) })
  return linhas.map((linha) => ({ ...linha, ...pendentes[linha.usuarioId] }))
}

/** Total do jogo em cada estatística. */
export function totaisDaSumula(linhas: Valores[]): Valores {
  return linhas.reduce(
    (total, linha) => ({
      gols: total.gols + linha.gols,
      assistencias: total.assistencias + linha.assistencias,
      defesas: total.defesas + linha.defesas,
      desarmes: total.desarmes + linha.desarmes,
    }),
    ZERADO,
  )
}

/** Mensagem no lugar quando um lançamento não grava (o número volta ao que estava). */
export function mensagemDaSumula(erro: Error) {
  if (!(erro instanceof ErroDaApi)) return 'A API está fora do ar. O número voltou ao que estava; tente de novo.'
  if (erro.status === 409) return 'A súmula está fechada: o jogo ainda não começou, foi cancelado ou o ranking já saiu.'
  if (erro.status === 403) return 'Só os admins lançam a súmula.'
  if (erro.status === 501) return 'A súmula ainda não grava no servidor (em implementação). O número voltou ao que estava.'
  // 400 (fora de 0 a 30, jogador que não está confirmado) e o resto: a mensagem da API.
  return erro.message
}
