import { ErroDaApi } from '../api/cliente.ts'
import type { Avaliacao, CorpoDaAvaliacao, FaseDaAvaliacao, JogoResumo, ParticipanteDaAvaliacao } from './api.ts'
import { partesDe } from './formato.ts'
import { horasEMinutos } from './relogio.ts'
import { valoresDe, type Valores } from './sumula.ts'

/** Estrelas de 1 a 5 (a nota vale estrelas x 2). */
export const ESTRELAS = [1, 2, 3, 4, 5] as const
export const MAXIMO_DE_ESTRELAS = 5

export type Notas = Record<string, number>

const ZERADO: Valores = { gols: 0, assistencias: 0, defesas: 0, desarmes: 0 }

/** Nota com uma casa e vírgula: 9 vira "9,0". */
export const formatarNota = (valor: number | string) => Number(valor).toFixed(1).replace('.', ',')

/** A aba do pós-jogo na página do jogo: Avaliação (aberta ou encerrada), Resultados (publicada) ou nenhuma. */
export function abaDoPosJogo(fase: FaseDaAvaliacao | undefined): 'avaliacao' | 'resultados' | null {
  if (fase === 'aberta' || fase === 'encerrada') return 'avaliacao'
  if (fase === 'publicada') return 'resultados'
  return null
}

/** O que o cartão do jogo na home mostra sobre a avaliação (back antigo, sem `avaliacao`: nada). */
export function avaliacaoNoCartao(jogo: Pick<JogoResumo, 'avaliacao' | 'jaAvaliei'>): 'avaliar' | 'enviada' | 'resultados' | null {
  const fase = jogo.avaliacao?.fase
  if (fase === 'aberta') return jogo.jaAvaliei ? 'enviada' : 'avaliar'
  if (fase === 'publicada') return 'resultados'
  return null
}

/** "11:00 · 21/12": quando a avaliação fecha (fim do jogo + 24 h), no fuso do jogo. */
export function fechaAs(terminaEm: string) {
  const { hora, dia } = partesDe(terminaEm)
  return `${hora} · ${dia}`
}

/** Quando fecha e quanto falta ("faltam 23 h 10 min"). */
export function prazoDaAvaliacao(terminaEm: string, agora: number) {
  const minutos = Math.max(0, Math.ceil((Date.parse(terminaEm) - agora) / 60_000))
  return { fechaAs: fechaAs(terminaEm), faltam: minutos > 0 ? `faltam ${horasEMinutos(minutos)}` : 'fechando' }
}

/** Os outros participantes (quem eu avalio). */
export const outrosParticipantes = (participantes: ParticipanteDaAvaliacao[]) => participantes.filter((participante) => !participante.souEu)

/** O formulário começa com o que eu já mandei: minhas estatísticas atuais e as notas que eu dei. */
export function inicioDoFormulario(avaliacao: Avaliacao): { estatisticas: Valores; notas: Notas } {
  const notas: Notas = {}
  for (const nota of avaliacao.minhasNotas) notas[nota.usuarioId] = Number(nota.estrelas)
  return { estatisticas: avaliacao.minhasEstatisticas ? valoresDe(avaliacao.minhasEstatisticas) : ZERADO, notas }
}

/** Quantos dos outros já têm nota minha. */
export const avaliados = (outros: ParticipanteDaAvaliacao[], notas: Notas) => outros.filter((outro) => notas[outro.usuarioId]).length

/** Corpo do PUT: minhas estatísticas e só as notas dadas (as que faltam ficam como estavam na API). */
export function corpoDaAvaliacao(estatisticas: Valores, notas: Notas, outros: ParticipanteDaAvaliacao[]): CorpoDaAvaliacao {
  return {
    estatisticas,
    notas: outros.filter((outro) => notas[outro.usuarioId]).map((outro) => ({ usuarioId: outro.usuarioId, estrelas: notas[outro.usuarioId] })),
  }
}

type Mensagens = { 403: string; 409: string }

/** Mensagem no lugar quando enviar, encerrar ou publicar não dá certo (400 e o resto: a mensagem da API). */
export function mensagemDoErro(erro: Error, mensagens: Mensagens) {
  if (!(erro instanceof ErroDaApi)) return 'A API está fora do ar. Tente de novo.'
  if (erro.status === 403 || erro.status === 409) return mensagens[erro.status]
  if (erro.status === 501) return 'A avaliação ainda não funciona no servidor (em implementação).'
  return erro.message
}

export const ERROS_DO_ENVIO: Mensagens = {
  403: 'Você não jogou esta partida: só os participantes avaliam.',
  409: 'A avaliação não está aberta: ela já fechou ou o ranking já saiu.',
}
