import type { JogoResumo } from './api.ts'

/** O que a tela precisa saber do jogo para dizer o que fazer agora (o resumo da home já vem assim). */
export type JogoNoMomento = Pick<JogoResumo, 'inicio' | 'fim' | 'situacao' | 'avaliacao' | 'minhaPresenca' | 'jaAvaliei' | 'souParticipante'>

/**
 * Do convite aos resultados. `falta` (ms) é o tempo até o início (convite e antes), até a votação abrir sozinha (lancamento:
 * os admins fecham as estatísticas) ou até o ranking sair sozinho (avaliar, aguardando e encerrada). `terminado` é o jogo que
 * acabou e a API ainda não virou a fase.
 */
export type Momento =
  | { tipo: 'convite' | 'antes' | 'lancamento' | 'avaliar' | 'aguardando' | 'encerrada'; falta: number }
  | { tipo: 'cancelado' | 'aoVivo' | 'terminado' | 'publicado' }

export function momentoDoJogo(jogo: JogoNoMomento, agora: number): Momento {
  if (jogo.situacao === 'cancelado') return { tipo: 'cancelado' }
  const paraComecar = Date.parse(jogo.inicio) - agora
  if (paraComecar > 0) return { tipo: jogo.minhaPresenca?.resposta === 'pendente' ? 'convite' : 'antes', falta: paraComecar }
  if (agora < Date.parse(jogo.fim)) return { tipo: 'aoVivo' }
  return momentoDaAvaliacao(jogo, agora)
}

function momentoDaAvaliacao({ avaliacao, jaAvaliei, souParticipante }: JogoNoMomento, agora: number): Momento {
  const ate = (instante: string | null) => (instante ? Math.max(0, Date.parse(instante) - agora) : 0)
  const falta = ate(avaliacao.terminaEm)
  switch (avaliacao.fase) {
    case 'lancamento':
      return { tipo: 'lancamento', falta: ate(avaliacao.votacaoAbreEm) }
    case 'aberta':
      return { tipo: souParticipante && !jaAvaliei ? 'avaliar' : 'aguardando', falta }
    case 'encerrada':
      return { tipo: 'encerrada', falta }
    case 'publicada':
      return { tipo: 'publicado' }
    default:
      return { tipo: 'terminado' }
  }
}

const MINUTO = 60_000
const DIA = 24 * 60

/** Minutos inteiros, para cima: 30 s ainda é 1 min. */
const minutosPara = (ms: number) => Math.max(0, Math.ceil(ms / MINUTO))

/** Relógio curto dos cartões: "2d 4h" acima de um dia, senão "23h57" ou "0h10". */
export function contagem(ms: number) {
  const minutos = minutosPara(ms)
  const horas = Math.floor(minutos / 60)
  if (minutos > DIA) return `${Math.floor(horas / 24)}d ${horas % 24}h`
  return `${horas}h${String(minutos % 60).padStart(2, '0')}`
}

/** Para frases: "8 minutos", "1 minuto" ou, de uma hora em diante, a contagem ("2h10"). */
export function tempoQueFalta(ms: number) {
  const minutos = minutosPara(ms)
  if (minutos >= 60) return contagem(ms)
  return minutos === 1 ? '1 minuto' : `${minutos} minutos`
}
