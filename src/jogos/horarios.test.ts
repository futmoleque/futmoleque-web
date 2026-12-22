import { describe, expect, it } from 'vitest'
import {
  alternarDia,
  comJogosPorSemana,
  diaDaLinhaEditavel,
  diasNoPlural,
  horariosDe,
  horariosParaApi,
  horariosVazios,
  MENSAGEM_DE_CRUZAMENTO,
  repartir,
  resumoDosHorarios,
  validarHorarios,
  type HorariosDoMensal,
} from './horarios.ts'

const comDias = (jogos: number, ...dias: Parameters<typeof alternarDia>[1][]) =>
  dias.reduce((horarios, dia) => alternarDia(horarios, dia, 60), comJogosPorSemana(horariosVazios(), jogos, 60))

describe('horários do mensal', () => {
  it('com 1 jogo, a escolha do dia é simples', () => {
    const horarios = comDias(1, 'sabado', 'quarta')
    expect(horarios.dias).toEqual(['quarta'])
    expect(horarios.linhas).toEqual([{ dia: 'quarta', hora: '20', minuto: '00' }])
  })

  it('um dia só leva todas as linhas, uma depois da outra', () => {
    const horarios = comDias(3, 'sabado')
    expect(horarios.linhas.map((linha) => `${linha.dia} ${linha.hora}:${linha.minuto}`)).toEqual(['sabado 20:00', 'sabado 21:00', 'sabado 22:00'])
    expect(validarHorarios(horarios, 60)).toEqual({ linhas: {} })
  })

  it('tantos dias quanto jogos: um jogo por dia, na ordem da semana', () => {
    const horarios = comDias(2, 'sabado', 'quarta')
    expect(horarios.linhas.map((linha) => linha.dia)).toEqual(['quarta', 'sabado'])
    expect(diaDaLinhaEditavel(horarios)).toBe(false)
  })

  it('não deixa escolher mais dias que jogos', () => {
    expect(comDias(2, 'segunda', 'quarta', 'sexta').dias).toEqual(['segunda', 'quarta'])
  })

  it('menos dias que jogos: reparte em blocos e deixa trocar o dia da linha', () => {
    const horarios = comDias(3, 'quarta', 'sabado')
    expect(horarios.linhas.map((linha) => linha.dia)).toEqual(['quarta', 'quarta', 'sabado'])
    expect(diaDaLinhaEditavel(horarios)).toBe(true)
  })

  it('reduzir os jogos tira os dias a mais e mantém os horários das linhas', () => {
    const tres = comDias(3, 'segunda', 'quarta', 'sexta')
    const comHorario = { ...tres, linhas: tres.linhas.map((linha, i) => ({ ...linha, hora: String(18 + i) })) }
    const dois = comJogosPorSemana(comHorario, 2, 60)
    expect(dois.dias).toEqual(['segunda', 'quarta'])
    expect(dois.linhas).toEqual([
      { dia: 'segunda', hora: '18', minuto: '00' },
      { dia: 'quarta', hora: '19', minuto: '00' },
    ])
  })

  it('exige o dia e que todo dia escolhido tenha um jogo', () => {
    expect(validarHorarios(horariosVazios(), 60).dias).toBe('Escolha o dia da semana.')
    const semJogoNaQuarta: HorariosDoMensal = { jogosPorSemana: 3, dias: ['quarta', 'sabado'], linhas: repartir(['sabado'], 3, [], 60) }
    expect(validarHorarios(semJogoNaQuarta, 60).dias).toBe('Todo dia escolhido precisa de ao menos um jogo.')
  })

  it('jogos que se cruzam dão erro na linha; encostar pode', () => {
    const horarios = comDias(2, 'sabado')
    const encostados = { ...horarios, linhas: [{ dia: 'sabado' as const, hora: '20', minuto: '00' }, { dia: 'sabado' as const, hora: '21', minuto: '00' }] }
    expect(validarHorarios(encostados, 60).linhas).toEqual({})
    expect(validarHorarios(encostados, 90).linhas).toEqual({ 1: MENSAGEM_DE_CRUZAMENTO })
  })

  it('confere o jogo que passa da meia-noite, inclusive de sábado para domingo', () => {
    const virada: HorariosDoMensal = { jogosPorSemana: 2, dias: ['domingo', 'sabado'], linhas: [{ dia: 'domingo', hora: '00', minuto: '15' }, { dia: 'sabado', hora: '23', minuto: '30' }] }
    expect(validarHorarios(virada, 60).linhas).toEqual({ 1: MENSAGEM_DE_CRUZAMENTO })
  })

  it('converte para a API e volta', () => {
    const horarios = comDias(2, 'sabado')
    const corpo = horariosParaApi(horarios)
    expect(corpo).toEqual([
      { id: null, diaDaSemana: 'sabado', horarioInicio: '20:00' },
      { id: null, diaDaSemana: 'sabado', horarioInicio: '21:00' },
    ])
    expect(horariosDe(corpo)).toEqual(horarios)
  })

  it('resume os horários por dia', () => {
    const salvos = [
      { diaDaSemana: 'sabado' as const, horarioInicio: '21:00:00' },
      { diaDaSemana: 'quarta' as const, horarioInicio: '19:00' },
      { diaDaSemana: 'sabado' as const, horarioInicio: '20:00' },
    ]
    expect(resumoDosHorarios(salvos)).toBe('Quarta 19:00 · Sábado 20:00 e 21:00')
    expect(diasNoPlural(salvos)).toBe('quartas e sábados')
  })
})
