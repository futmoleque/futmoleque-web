import type { DiaDaSemana } from './api.ts'
import { DIAS_DA_SEMANA, ORDEM_DOS_DIAS } from './formato.ts'

/**
 * Uma linha de horário do mensal ("Jogo 1"): o dia da semana e o horário de início, como texto enquanto edita.
 * O id é o do horário já salvo: a API mantém os jogos (e a presença) do horário mandado com ele.
 */
export type LinhaDeHorario = { id?: string; dia: DiaDaSemana | ''; hora: string; minuto: string }

/** Jogos por semana, os dias escolhidos e uma linha por jogo. */
export type HorariosDoMensal = { jogosPorSemana: number; dias: DiaDaSemana[]; linhas: LinhaDeHorario[] }

/** Erros dos horários: o dos dias e o de cada linha (pela posição). */
export type ErrosDosHorarios = { dias?: string; linhas: Record<number, string> }

/** Horário como a API recebe e devolve. */
export type HorarioDaApi = { id?: string | null; diaDaSemana: DiaDaSemana; horarioInicio: string }

export const MAXIMO_DE_JOGOS = 7
export const MENSAGEM_DE_CRUZAMENTO = 'Dois jogos no mesmo dia não podem se cruzar.'

const MINUTOS_DO_DIA = 24 * 60
const MINUTOS_DA_SEMANA = 7 * MINUTOS_DO_DIA
const HORARIO_PADRAO = { hora: '20', minuto: '00' }
const doisDigitos = (n: number) => String(n).padStart(2, '0')
const emMinutos = (linha: Pick<LinhaDeHorario, 'hora' | 'minuto'>) => Number(linha.hora) * 60 + Number(linha.minuto)
const naOrdem = (dias: DiaDaSemana[]) => ORDEM_DOS_DIAS.filter((dia) => dias.includes(dia))

export const horariosVazios = (): HorariosDoMensal => ({ jogosPorSemana: 1, dias: [], linhas: [{ dia: '', ...HORARIO_PADRAO }] })

/** Horário sugerido para uma linha nova: logo depois do jogo anterior, se for no mesmo dia; senão, 20:00. */
function horarioSugerido(anterior: LinhaDeHorario | undefined, dia: LinhaDeHorario['dia'], duracao: number) {
  if (!anterior || anterior.dia !== dia) return HORARIO_PADRAO
  const inicio = Math.min(emMinutos(anterior) + duracao, MINUTOS_DO_DIA - 5)
  const arredondado = inicio - (inicio % 5)
  return { hora: doisDigitos(Math.floor(arredondado / 60)), minuto: doisDigitos(arredondado % 60) }
}

/**
 * Uma linha por jogo, repartidas entre os dias na ordem da semana: tantos dias quanto jogos dá um jogo por dia;
 * um dia só leva todas as linhas; menos dias que jogos reparte em blocos (3 jogos em 2 dias: 2 no 1º, 1 no 2º).
 * As linhas que já existiam mantêm o horário.
 */
export function repartir(dias: DiaDaSemana[], jogosPorSemana: number, anteriores: LinhaDeHorario[], duracao: number): LinhaDeHorario[] {
  const ordenados = naOrdem(dias)
  const linhas: LinhaDeHorario[] = []
  for (let i = 0; i < jogosPorSemana; i++) {
    const dia = ordenados.length ? ordenados[Math.floor((i * ordenados.length) / jogosPorSemana)] : ''
    const anterior = anteriores[i]
    linhas.push(anterior ? { ...anterior, dia } : { dia, ...horarioSugerido(linhas[i - 1], dia, duracao) })
  }
  return linhas
}

/** Muda os jogos por semana: os dias a mais saem (ficam os primeiros) e as linhas são repartidas de novo. */
export function comJogosPorSemana(horarios: HorariosDoMensal, jogosPorSemana: number, duracao: number): HorariosDoMensal {
  const dias = naOrdem(horarios.dias).slice(0, jogosPorSemana)
  return { jogosPorSemana, dias, linhas: repartir(dias, jogosPorSemana, horarios.linhas, duracao) }
}

/** Marca ou desmarca um dia. Com 1 jogo, a escolha é simples (troca o dia); com mais, até tantos dias quanto os jogos. */
export function alternarDia(horarios: HorariosDoMensal, dia: DiaDaSemana, duracao: number): HorariosDoMensal {
  const { jogosPorSemana, dias } = horarios
  let novos: DiaDaSemana[]
  if (jogosPorSemana === 1) novos = [dia]
  else if (dias.includes(dia)) novos = dias.filter((escolhido) => escolhido !== dia)
  else if (dias.length < jogosPorSemana) novos = [...dias, dia]
  else return horarios
  return { ...horarios, dias: naOrdem(novos), linhas: repartir(novos, jogosPorSemana, horarios.linhas, duracao) }
}

export function mudarLinha(horarios: HorariosDoMensal, indice: number, parcial: Partial<LinhaDeHorario>): HorariosDoMensal {
  return { ...horarios, linhas: horarios.linhas.map((linha, i) => (i === indice ? { ...linha, ...parcial } : linha)) }
}

/** O dia de cada linha só pode ser trocado quando há mais de um dia e menos dias que jogos. */
export const diaDaLinhaEditavel = ({ dias, jogosPorSemana }: HorariosDoMensal) => dias.length > 1 && dias.length < jogosPorSemana

/** Minuto da semana (domingo 00:00 = 0) em que a linha começa. */
const naSemana = (linha: LinhaDeHorario) => ORDEM_DOS_DIAS.indexOf(linha.dia as DiaDaSemana) * MINUTOS_DO_DIA + emMinutos(linha)

/** Dois jogos se cruzam quando um começa antes do outro acabar (encostar pode), inclusive de sábado para domingo. */
function cruzam(a: number, b: number, duracao: number) {
  return [-MINUTOS_DA_SEMANA, 0, MINUTOS_DA_SEMANA].some((volta) => a < b + volta + duracao && b + volta < a + duracao)
}

/** As mesmas regras que a API confere: dias escolhidos, todo dia com um jogo e jogos que não se cruzam. */
export function validarHorarios(horarios: HorariosDoMensal, duracao: number): ErrosDosHorarios {
  const erros: ErrosDosHorarios = { linhas: {} }
  const { dias, linhas, jogosPorSemana } = horarios
  if (!dias.length) erros.dias = jogosPorSemana === 1 ? 'Escolha o dia da semana.' : `Escolha de 1 a ${jogosPorSemana} dias.`
  else if (dias.some((dia) => !linhas.some((linha) => linha.dia === dia))) erros.dias = 'Todo dia escolhido precisa de ao menos um jogo.'
  if (erros.dias) return erros

  linhas.forEach((linha, i) => {
    const cruzaComAnterior = linhas.slice(0, i).some((outra) => cruzam(naSemana(outra), naSemana(linha), duracao))
    if (cruzaComAnterior) erros.linhas[i] = MENSAGEM_DE_CRUZAMENTO
  })
  return erros
}

export const temErroNosHorarios = (erros: ErrosDosHorarios) => Boolean(erros.dias) || Object.keys(erros.linhas).length > 0

/** As linhas no formato do corpo da API. */
export const horariosParaApi = (horarios: HorariosDoMensal): (HorarioDaApi & { id: string | null })[] =>
  horarios.linhas.map(({ id, dia, hora, minuto }) => ({ id: id ?? null, diaDaSemana: dia as DiaDaSemana, horarioInicio: `${hora}:${minuto}` }))

/** Estado do formulário a partir dos horários salvos do mensal. */
export function horariosDe(salvos: HorarioDaApi[]): HorariosDoMensal {
  const ordenados = ordenar(salvos)
  const linhas = ordenados.map(({ id, diaDaSemana, horarioInicio }) => {
    const [hora = '20', minuto = '00'] = horarioInicio.split(':')
    return { ...(id && { id }), dia: diaDaSemana, hora, minuto }
  })
  return { jogosPorSemana: linhas.length, dias: naOrdem([...new Set(ordenados.map((horario) => horario.diaDaSemana))]), linhas }
}

/** Na ordem da semana e, no mesmo dia, do mais cedo ao mais tarde. */
export const ordenar = <T extends HorarioDaApi>(horarios: T[]) =>
  [...horarios].sort((a, b) => ORDEM_DOS_DIAS.indexOf(a.diaDaSemana) - ORDEM_DOS_DIAS.indexOf(b.diaDaSemana) || a.horarioInicio.localeCompare(b.horarioInicio))

/** "Quarta 19:00 · Sábado 20:00 e 21:00" (horário sem os segundos). */
export function resumoDosHorarios(horarios: HorarioDaApi[]) {
  const porDia = new Map<DiaDaSemana, string[]>()
  for (const { diaDaSemana, horarioInicio } of ordenar(horarios)) porDia.set(diaDaSemana, [...(porDia.get(diaDaSemana) ?? []), horarioInicio.slice(0, 5)])
  return [...porDia].map(([dia, horas]) => `${DIAS_DA_SEMANA[dia]} ${juntar(horas)}`).join(' · ')
}

/** "20:00", "20:00 e 21:00", "19:00, 20:00 e 21:00". */
const juntar = (itens: string[]) => (itens.length < 2 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`)

/** "sábados" / "quartas e sábados": para o "Mensal · ..." do topo da página. */
export function diasNoPlural(horarios: HorarioDaApi[]) {
  const dias = naOrdem([...new Set(horarios.map((horario) => horario.diaDaSemana))])
  return juntar(dias.map((dia) => `${DIAS_DA_SEMANA[dia].toLowerCase()}s`))
}

/** Erros da API nos horários ("Horarios[1].HorarioInicio" vai para a linha 2; "Horarios" vai para os dias). */
export function errosDosHorariosDaApi(campos: Record<string, string[]>): ErrosDosHorarios {
  const erros: ErrosDosHorarios = { linhas: {} }
  for (const [chave, mensagens] of Object.entries(campos)) {
    const linha = /^horarios\[(\d+)\]/i.exec(chave)
    if (linha) erros.linhas[Number(linha[1])] ??= mensagens[0]
    else if (/^horarios$/i.test(chave)) erros.dias ??= mensagens[0]
  }
  return erros
}
