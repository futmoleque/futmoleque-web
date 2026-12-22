import { useEffect, useState } from 'react'
import { correndo, iniciar, lerCronometro, pausar, PARADO, salvarCronometro, tempoDe, type Cronometro } from './cronometroDaPartida.ts'

/** Cronômetro da partida do jogo (só neste aparelho), com Iniciar, Pausar e Zerar; atualiza a tela enquanto corre. */
export function useCronometroDaPartida(jogoId: string) {
  const [cronometro, setCronometro] = useState(() => lerCronometro(jogoId))
  const [agora, setAgora] = useState(Date.now)
  const ligado = correndo(cronometro)

  useEffect(() => {
    if (!ligado) return
    const relogio = setInterval(() => setAgora(Date.now()), 250)
    return () => clearInterval(relogio)
  }, [ligado])

  function trocar(mudar: (atual: Cronometro, instante: number) => Cronometro) {
    const instante = Date.now()
    const novo = mudar(cronometro, instante)
    salvarCronometro(jogoId, novo)
    setCronometro(novo)
    setAgora(instante)
  }

  return {
    tempo: tempoDe(cronometro, agora),
    correndo: ligado,
    zerado: !ligado && cronometro.acumulado === 0,
    iniciar: () => trocar(iniciar),
    pausar: () => trocar(pausar),
    zerar: () => trocar(() => PARADO),
  }
}
