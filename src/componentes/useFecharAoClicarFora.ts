import { useEffect, type RefObject } from 'react'

/** Enquanto aberto, um clique (ou toque) fora da caixa fecha. */
export function useFecharAoClicarFora(aberto: boolean, caixa: RefObject<HTMLElement | null>, fechar: () => void) {
  useEffect(() => {
    if (!aberto) return
    const aoClicar = (evento: PointerEvent) => {
      if (!caixa.current?.contains(evento.target as Node)) fechar()
    }
    document.addEventListener('pointerdown', aoClicar)
    return () => document.removeEventListener('pointerdown', aoClicar)
  }, [aberto, caixa, fechar])
}
