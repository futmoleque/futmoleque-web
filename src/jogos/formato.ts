import type { DiaDaSemana, JogoResumo, MinhaPresenca } from './api.ts'

export const DIAS_DA_SEMANA: Record<DiaDaSemana, string> = {
  domingo: 'Domingo',
  segunda: 'Segunda',
  terca: 'Terça',
  quarta: 'Quarta',
  quinta: 'Quinta',
  sexta: 'Sexta',
  sabado: 'Sábado',
}

export const ORDEM_DOS_DIAS = Object.keys(DIAS_DA_SEMANA) as DiaDaSemana[]

/** Dia da semana de uma data "aaaa-mm-dd" (sem depender do fuso do navegador). */
export function diaDaSemanaDe(data: string): DiaDaSemana {
  const [ano, mes, dia] = data.split('-').map(Number)
  return ORDEM_DOS_DIAS[new Date(Date.UTC(ano, mes - 1, dia)).getUTCDay()]
}

/** "Todo domingo" / "Todo sábado" (sábado e domingo pedem "todo"; os outros, "toda"). */
export function todoDia(dia: DiaDaSemana) {
  const nome = DIAS_DA_SEMANA[dia].toLowerCase()
  return dia === 'sabado' || dia === 'domingo' ? `Todo ${nome}` : `Toda ${nome}`
}

/**
 * Partes de um horário ISO da API ("2026-12-21T09:00:00-03:00"). A API manda com o offset do fuso do mensal,
 * então a data e a hora do texto já são as do local do jogo: lemos direto, sem converter para o fuso do navegador.
 */
export function partesDe(iso: string) {
  const [data, resto = ''] = iso.split('T')
  const [, mes, dia] = data.split('-')
  return { data, dia: `${dia}/${mes}`, hora: resto.slice(0, 5), diaDaSemana: diaDaSemanaDe(data) }
}

/** "Sábado, 21/12 · 09:00" */
export function dataEHora(iso: string) {
  const { dia, hora, diaDaSemana } = partesDe(iso)
  return `${DIAS_DA_SEMANA[diaDaSemana]}, ${dia} · ${hora}`
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

/** "Terça-feira, 22 de dez." */
export function dataPorExtenso(iso: string) {
  const { data, diaDaSemana } = partesDe(iso)
  const [, mes, dia] = data.split('-').map(Number)
  const fimDeSemana = diaDaSemana === 'sabado' || diaDaSemana === 'domingo'
  return `${DIAS_DA_SEMANA[diaDaSemana]}${fimDeSemana ? '' : '-feira'}, ${dia} de ${MESES[mes - 1]}.`
}

/** "09:00 às 11:00" */
export const horario = (inicio: string, fim: string) => `${partesDe(inicio).hora} às ${partesDe(fim).hora}`

/** "20/12/2026" a partir de "2026-12-20". */
export function dataCurta(data: string) {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

export const DURACOES = [45, 60, 90, 120, 150, 180, 210, 240] as const

/** 45 vira "45 min", 90 vira "1h30", 120 vira "2 h". */
export function rotuloDaDuracao(minutos: number) {
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  if (horas === 0) return `${resto} min`
  return resto === 0 ? `${horas} h` : `${horas}h${String(resto).padStart(2, '0')}`
}

export type SeloDaPresenca = { texto: string; tom: 'verde' | 'ambar' | 'escuro' | 'azul' }

/** "nenhum jogo ainda", "1 jogo", "3 jogos". */
export function contarJogos(partidas: number | string) {
  const quantos = Number(partidas)
  if (!quantos) return 'nenhum jogo ainda'
  return quantos === 1 ? '1 jogo' : `${quantos} jogos`
}

/** Selo do jogo na lista: confirmado (com a lotação), na espera, não vou ou responda. */
export function seloDaPresenca(presenca: MinhaPresenca | null, jogo: Pick<JogoResumo, 'confirmados' | 'vagas'>): SeloDaPresenca {
  const lotacao = `${jogo.confirmados}/${jogo.vagas} jogadores`
  if (presenca?.posicaoNaEspera) return { texto: `Na espera (${presenca.posicaoNaEspera}º)`, tom: 'ambar' }
  if (presenca?.resposta === 'vou') return { texto: `Confirmado · ${lotacao}`, tom: 'verde' }
  if (presenca?.resposta === 'naoVou') return { texto: 'Não vou', tom: 'escuro' }
  return { texto: `Responda · ${lotacao}`, tom: 'azul' }
}
