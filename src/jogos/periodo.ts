/** Um ano, ou um mês dele (1 a 12). */
export type Periodo = { ano: number; mes?: number }
export type Mes = Required<Periodo>

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

/** Antes disto não havia partidas no FutMoleque: a troca de período para aqui. */
export const PRIMEIRO_MES: Mes = { ano: 2026, mes: 12 }

/** O mês de agora no horário de Brasília, o mesmo que a API usa para fechar o mês. */
export function mesDeAgora(agora = new Date()): Mes {
  const [ano, mes] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit' }).format(agora).split('-').map(Number)
  return { ano, mes }
}

export function somarMeses({ ano, mes }: Mes, meses: number): Mes {
  const total = ano * 12 + (mes - 1) + meses
  return { ano: Math.floor(total / 12), mes: (total % 12) + 1 }
}

/** Negativo se `a` vem antes de `b`. */
export const compararMeses = (a: Mes, b: Mes) => a.ano * 12 + a.mes - (b.ano * 12 + b.mes)

/** "Dezembro de 2026" */
export const nomeDoMes = ({ ano, mes }: Mes) => `${MESES[mes - 1]} de ${ano}`

/** "2026-12", como fica no endereço. */
export const textoDoMes = ({ ano, mes }: Mes) => `${ano}-${String(mes).padStart(2, '0')}`

/** O período do endereço: ?mes=2026-12 ou ?ano=2026. Sem ele, ou fora do que a API aceita (2000 a 2100), o ano atual. */
export function periodoDoEndereco(parametros: URLSearchParams, anoAtual: number): Periodo {
  const mes = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(parametros.get('mes') ?? '')
  if (mes && anoAceito(Number(mes[1]))) return { ano: Number(mes[1]), mes: Number(mes[2]) }
  const ano = Number(parametros.get('ano'))
  return { ano: anoAceito(ano) ? ano : anoAtual }
}

const anoAceito = (ano: number) => Number.isInteger(ano) && ano >= 2000 && ano <= 2100
