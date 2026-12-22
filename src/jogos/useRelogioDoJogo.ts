import { useEffect, useRef, useState } from 'react'
import { useAtualizarJogos } from './api.ts'
import { esperaAteODia, estadoDoRelogio, type EstadoDoRelogio, type JogoNoRelogio } from './relogio.ts'

/** O maior atraso que o setTimeout aceita (cerca de 24 dias). */
const MAIOR_ESPERA = 2 ** 31 - 1

/**
 * Estado do relógio do jogo, atualizado sozinho: a cada segundo só no dia do jogo (começa hoje e ao vivo);
 * no jogo de outro dia, uma vez à meia-noite do dia dele; encerrado e cancelado ficam parados.
 * Quando o jogo acaba com a tela aberta, busca de novo as listas de jogos (ele sai das próximas peladas).
 */
export function useRelogioDoJogo(jogo: JogoNoRelogio): EstadoDoRelogio {
  const [agora, setAgora] = useState(Date.now)
  const estado = estadoDoRelogio(jogo, agora)
  const correndo = estado.fase === 'comecaHoje' || estado.fase === 'aoVivo'
  const espera = estado.fase === 'marcado' ? esperaAteODia(jogo, agora) : null

  useEffect(() => {
    if (!correndo) return
    const relogio = setInterval(() => setAgora(Date.now()), 1000)
    return () => clearInterval(relogio)
  }, [correndo])

  useEffect(() => {
    if (espera === null || espera > MAIOR_ESPERA) return
    const despertador = setTimeout(() => setAgora(Date.now()), espera)
    return () => clearTimeout(despertador)
  }, [espera])

  useAtualizarAoEncerrar(estado.fase)
  return estado
}

function useAtualizarAoEncerrar(fase: EstadoDoRelogio['fase']) {
  const atualizar = useAtualizarJogos()
  const anterior = useRef(fase)
  useEffect(() => {
    if (anterior.current === 'aoVivo' && fase === 'encerrado') atualizar()
    anterior.current = fase
  }, [fase, atualizar])
}
