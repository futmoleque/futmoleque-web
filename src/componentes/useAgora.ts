import { useEffect, useState } from 'react'

const MINUTO = 60_000
/** Folga para o relógio acordar já depois da virada, e não um milésimo antes. */
const FOLGA = 20

/** A hora de agora, de minuto em minuto e na hora exata de cada marco (início, fim, prazo), para as contagens andarem sozinhas. */
export function useAgora(...marcos: (string | null | undefined)[]) {
  const [agora, setAgora] = useState(Date.now)
  const proximo = Math.min(...marcos.map((marco) => (marco ? Date.parse(marco) : 0)).filter((marco) => marco > agora))

  useEffect(() => {
    const espera = Math.min(MINUTO, Math.max(0, proximo - Date.now()) + FOLGA)
    const relogio = setTimeout(() => setAgora(Date.now()), espera)
    return () => clearTimeout(relogio)
  }, [agora, proximo])

  return agora
}
