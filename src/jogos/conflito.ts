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

type CamposDoHorario = Pick<CamposDoJogo, 'data' | 'hora' | 'minuto' | 'duracaoMinutos'>
type MensalDoConflito = Pick<Mensal, 'dataInicio' | 'horarios' | 'duracaoMinutos' | 'proximoJogo'>

/**
 * Aviso antecipado da regra de conflito (a API confere de verdade e responde 409): o avulso do mensal não pode cruzar
 * nenhum horário do mensal pela regra (dia da semana, horário e duração), inclusive semanas ainda não geradas.
 * Encostar pode; o próximo jogo do mensal, se cancelado, libera o horário; antes de o mensal começar não há jogo dele.
 * Olha a véspera também, por causa do jogo que passa da meia-noite.
 */
export function cruzaComOMensal(campos: CamposDoHorario, mensal: MensalDoConflito) {
  if (!campos.data) return false
  const inicio = emMinutos(`${campos.hora}:${campos.minuto}`)
  const fim = inicio + Number(campos.duracaoMinutos)
  const duracaoDoMensal = Number(mensal.duracaoMinutos)
  // O próximo jogo cancelado libera o seu dia e horário ("2026-12-26 20:00").
  const proximo = mensal.proximoJogo
  const cancelado = proximo?.situacao === 'cancelado' ? `${partesDe(proximo.inicio).data} ${partesDe(proximo.inicio).hora}` : null

  return [-1, 0, 1].some((deslocamento) => {
    const dia = somarDias(campos.data, deslocamento)
    if (dia < mensal.dataInicio) return false
    return mensal.horarios.some((horario) => {
      if (diaDaSemanaDe(dia) !== horario.diaDaSemana) return false
      const comeca = emMinutos(horario.horarioInicio) + deslocamento * MINUTOS_DO_DIA
      if (cancelado === `${dia} ${horario.horarioInicio.slice(0, 5)}`) return false
      return inicio < comeca + duracaoDoMensal && comeca < fim
    })
  })
}
