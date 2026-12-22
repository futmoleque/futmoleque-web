import { ErroDaApi } from '../api/cliente.ts'
import type { ParticipanteDaAvaliacao } from './api.ts'
import { partesDe } from './formato.ts'

/** Estrelas de meia a 5, de meia em meia (a nota vale estrelas x 2). */
export const MEIA_ESTRELA = 0.5
export const MAXIMO_DE_ESTRELAS = 5

/** "3,5 estrelas", "1 estrela", "Meia estrela" ou, sem nota ainda (0), "Sem nota". */
export function textoDasEstrelas(estrelas: number) {
  if (!estrelas) return 'Sem nota'
  if (estrelas === MEIA_ESTRELA) return 'Meia estrela'
  return `${String(estrelas).replace('.', ',')} ${estrelas === 1 ? 'estrela' : 'estrelas'}`
}

/** Nota com uma casa e vírgula: 9 vira "9,0". */
export const formatarNota = (valor: number | string) => Number(valor).toFixed(1).replace('.', ',')

/** "11:00 · 21/12": quando a votação fecha (24 h depois de abrir), no fuso do jogo. */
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
  409: 'A votação não está aberta: ela já fechou ou o ranking já saiu.',
}
