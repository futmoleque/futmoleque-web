/**
 * Relógio do jogo, calculado pela hora (sem depender da situação da API, além do cancelado):
 * marcado (outro dia), começa hoje, ao vivo entre o início e o fim, e encerrado depois do fim.
 */

export type JogoNoRelogio = { inicio: string; fim: string; situacao: string }

export type EstadoDoRelogio =
  | { fase: 'cancelado' | 'marcado' | 'encerrado' }
  | { fase: 'comecaHoje'; faltaParaComecar: number }
  | { fase: 'aoVivo'; decorrido: number; total: number; faltam: number }

const MINUTO = 60_000

/** O fuso do texto da API ("-03:00" ou "Z"); sem fuso, vazio (lido na hora do navegador). */
const fusoDe = (iso: string) => /(Z|[+-]\d{2}:\d{2})$/.exec(iso)?.[1] ?? ''

/** Meia-noite do dia do jogo, no fuso do jogo. */
const meiaNoiteDoDia = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00${fusoDe(iso)}`)

export function estadoDoRelogio(jogo: JogoNoRelogio, agora: number): EstadoDoRelogio {
  if (jogo.situacao === 'cancelado') return { fase: 'cancelado' }
  const inicio = Date.parse(jogo.inicio)
  const fim = Date.parse(jogo.fim)
  if (agora >= fim) return { fase: 'encerrado' }
  if (agora >= inicio) return { fase: 'aoVivo', decorrido: agora - inicio, total: fim - inicio, faltam: fim - agora }
  if (agora >= meiaNoiteDoDia(jogo.inicio)) return { fase: 'comecaHoje', faltaParaComecar: inicio - agora }
  return { fase: 'marcado' }
}

/** Quanto falta (ms) para o jogo marcado virar "começa hoje". */
export const esperaAteODia = (jogo: JogoNoRelogio, agora: number) => meiaNoiteDoDia(jogo.inicio) - agora

/** Tempo de jogo em mm:ss; passa de 60 min sem virar hora ("95:10"). */
export function cronometro(ms: number) {
  const segundos = Math.max(0, Math.floor(ms / 1000))
  const dois = (valor: number) => String(valor).padStart(2, '0')
  return `${dois(Math.floor(segundos / 60))}:${dois(segundos % 60)}`
}

/** Minutos inteiros, para cima: 30 s ainda é 1 min. */
const minutosPara = (ms: number) => Math.max(1, Math.ceil(ms / MINUTO))

/** 130 vira "2 h 10 min", 120 vira "2 h", 25 vira "25 min". */
export function horasEMinutos(minutos: number) {
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  if (horas === 0) return `${resto} min`
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`
}

/** "Começa em 2 h 10 min" */
export const comecaEm = (ms: number) => `Começa em ${horasEMinutos(minutosPara(ms))}`

/** "faltam 25 min" ou "falta 1 min" */
export function faltamMinutos(ms: number) {
  const minutos = minutosPara(ms)
  return minutos === 1 ? 'falta 1 min' : `faltam ${minutos} min`
}
