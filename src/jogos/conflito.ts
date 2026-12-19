import type { Mensal } from './api.ts'
import type { CamposDoJogo } from './campos.ts'
import { diaDaSemanaDe, partesDe } from './formato.ts'

export const MENSAGEM_DE_CONFLITO = 'Já existe um jogo deste mensal nesse dia e horário.'

const MINUTOS_DO_DIA = 24 * 60
const emMinutos = (horario: string) => {
  const [hora, minuto] = horario.split(':').map(Number)
  return hora * 60 + minuto
}

/** Soma dias a "aaaa-mm-dd" (em UTC, sem depender do fuso do navegador). */
function somarDias(data: string, dias: number) {
  const [ano, mes, dia] = data.split('-').map(Number)
  return new Date(Date.UTC(ano, mes - 1, dia + dias)).toISOString().slice(0, 10)
}

/**
 * Aviso antecipado da regra de conflito (a API confere de verdade e responde 409): o avulso do mensal não pode cruzar
 * o horário de um jogo do mensal pela regra (dia da semana, horário e duração), inclusive semanas ainda não geradas.
 * Encostar pode; jogo do mensal cancelado libera o horário. Olha a véspera também, por causa do jogo que passa da meia-noite.
 */
export function cruzaComOMensal(campos: Pick<CamposDoJogo, 'data' | 'hora' | 'minuto' | 'duracaoMinutos'>, mensal: Mensal) {
  if (!campos.data) return false
  const inicio = emMinutos(`${campos.hora}:${campos.minuto}`)
  const fim = inicio + Number(campos.duracaoMinutos)
  const inicioDoMensal = emMinutos(mensal.jogo.horarioInicio)
  const duracaoDoMensal = Number(mensal.jogo.duracaoMinutos)
  const cancelados = new Set(mensal.proximosJogos.filter((jogo) => jogo.situacao === 'cancelado').map((jogo) => partesDe(jogo.inicio).data))

  return [-1, 0, 1].some((deslocamento) => {
    const dia = somarDias(campos.data, deslocamento)
    if (diaDaSemanaDe(dia) !== mensal.diaDaSemana || cancelados.has(dia)) return false
    const comeca = inicioDoMensal + deslocamento * MINUTOS_DO_DIA
    return inicio < comeca + duracaoDoMensal && comeca < fim
  })
}
