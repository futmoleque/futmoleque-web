import { ErroDaApi } from '../api/cliente.ts'
import type { ParticipanteDaAvaliacao } from './api.ts'
import { partesDe } from './formato.ts'

/** Estrelas de 1 a 5 (a nota vale estrelas x 2). */
export const ESTRELAS = [1, 2, 3, 4, 5] as const
export const MAXIMO_DE_ESTRELAS = 5

/** Nota com uma casa e vírgula: 9 vira "9,0". */
export const formatarNota = (valor: number | string) => Number(valor).toFixed(1).replace('.', ',')

/** "11:00 · 21/12": quando a avaliação fecha (fim do jogo + 24 h), no fuso do jogo. */
export function fechaAs(terminaEm: string) {
  const { hora, dia } = partesDe(terminaEm)
  return `${hora} · ${dia}`
}

/** Os outros participantes (quem eu avalio). */
export const outrosParticipantes = (participantes: ParticipanteDaAvaliacao[]) => participantes.filter((participante) => !participante.souEu)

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
