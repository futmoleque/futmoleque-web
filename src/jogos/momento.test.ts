import { describe, expect, it } from 'vitest'
import { jogoDoMensal } from '../testes/jogos.ts'
import { contagem, momentoDoJogo, tempoQueFalta, type JogoNoMomento } from './momento.ts'

const as = (hora: string, dia = 20) => Date.parse(`2026-12-${dia}T${hora}:00-03:00`)
const jogo = (mudancas: object = {}) => ({ ...jogoDoMensal, ...mudancas }) as JogoNoMomento
const comAvaliacao = (fase: string, mudancas: object = {}) =>
  jogo({ situacao: 'finalizado', souParticipante: true, avaliacao: { fase, votacaoAbreEm: '2026-12-20T12:30:00-03:00', terminaEm: '2026-12-21T11:00:00-03:00', publicadaEm: null }, ...mudancas })
const MIN = 60_000

describe('momento do jogo', () => {
  it.each([
    ['convite', jogo({ minhaPresenca: { resposta: 'pendente', posicaoNaEspera: null } }), as('08:00')],
    ['antes', jogo(), as('08:59')],
    ['aoVivo', jogo(), as('09:00')],
    ['aoVivo', jogo(), as('10:59')],
    ['terminado', jogo(), as('11:00')],
    ['cancelado', jogo({ situacao: 'cancelado' }), as('08:00')],
    ['lancamento', comAvaliacao('lancamento'), as('12:00')],
    ['avaliar', comAvaliacao('aberta'), as('12:00')],
    ['aguardando', comAvaliacao('aberta', { jaAvaliei: true }), as('12:00')],
    ['aguardando', comAvaliacao('aberta', { souParticipante: false }), as('12:00')],
    ['encerrada', comAvaliacao('encerrada'), as('12:00')],
    ['publicado', comAvaliacao('publicada'), as('12:00')],
  ])('%s', (tipo, atual, agora) => {
    expect(momentoDoJogo(atual, agora).tipo).toBe(tipo)
  })

  it('falta: até o início e, depois do jogo, até o ranking sair (nunca negativo)', () => {
    expect(momentoDoJogo(jogo(), as('08:50'))).toEqual({ tipo: 'antes', falta: 10 * MIN })
    expect(momentoDoJogo(comAvaliacao('aberta'), as('12:00'))).toEqual({ tipo: 'avaliar', falta: 23 * 60 * MIN })
    expect(momentoDoJogo(comAvaliacao('lancamento'), as('12:00'))).toEqual({ tipo: 'lancamento', falta: 30 * MIN })
    expect(momentoDoJogo(comAvaliacao('lancamento'), as('12:30'))).toEqual({ tipo: 'lancamento', falta: 0 })
    expect(momentoDoJogo(comAvaliacao('aberta'), as('12:00', 21))).toEqual({ tipo: 'avaliar', falta: 0 })
  })
})

describe('contagens', () => {
  it.each([
    [30_000, '0h01', '1 minuto'],
    [8 * MIN, '0h08', '8 minutos'],
    [(23 * 60 + 57) * MIN, '23h57', '23h57'],
    [24 * 60 * MIN, '24h00', '24h00'],
    [52 * 60 * MIN, '2d 4h', '2d 4h'],
  ])('%i ms: %s e "%s"', (ms, curta, frase) => {
    expect(contagem(ms)).toBe(curta)
    expect(tempoQueFalta(ms)).toBe(frase)
  })
})
