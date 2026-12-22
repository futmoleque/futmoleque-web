/**
 * Cronômetro da partida, só no aparelho (nada vai para a API): guarda o instante em que foi iniciado e o tempo já
 * acumulado em pausas anteriores, por jogo, no localStorage. Assim continua certo depois de recarregar a página.
 */

export type Cronometro = { inicioEm: number | null; acumulado: number }

export const PARADO: Cronometro = { inicioEm: null, acumulado: 0 }

/** Tempo marcado (ms): o acumulado mais o trecho que está correndo. */
export const tempoDe = (cronometro: Cronometro, agora: number) =>
  cronometro.acumulado + (cronometro.inicioEm === null ? 0 : Math.max(0, agora - cronometro.inicioEm))

export const correndo = (cronometro: Cronometro) => cronometro.inicioEm !== null

export const iniciar = (cronometro: Cronometro, agora: number): Cronometro =>
  correndo(cronometro) ? cronometro : { ...cronometro, inicioEm: agora }

export const pausar = (cronometro: Cronometro, agora: number): Cronometro =>
  correndo(cronometro) ? { inicioEm: null, acumulado: tempoDe(cronometro, agora) } : cronometro

const chave = (jogoId: string) => `futmoleque.cronometro.${jogoId}`

const ehNumero = (valor: unknown): valor is number => typeof valor === 'number' && Number.isFinite(valor)

/** O cronômetro salvo do jogo; parado e zerado se não houver (ou se o salvo estiver estragado). */
export function lerCronometro(jogoId: string): Cronometro {
  try {
    const salvo = JSON.parse(localStorage.getItem(chave(jogoId)) ?? 'null') as Partial<Cronometro> | null
    if (!salvo || !ehNumero(salvo.acumulado) || !(salvo.inicioEm === null || ehNumero(salvo.inicioEm))) return PARADO
    return { inicioEm: salvo.inicioEm, acumulado: salvo.acumulado }
  } catch {
    return PARADO
  }
}

/** Salva o cronômetro; zerado e parado, apaga (não deixa lixo no aparelho). */
export function salvarCronometro(jogoId: string, cronometro: Cronometro) {
  if (!correndo(cronometro) && cronometro.acumulado === 0) localStorage.removeItem(chave(jogoId))
  else localStorage.setItem(chave(jogoId), JSON.stringify(cronometro))
}
