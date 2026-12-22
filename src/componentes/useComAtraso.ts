import { useEffect, useState } from 'react'

/** O valor só muda depois de um tempo sem digitar (a busca não vai à API a cada letra). */
export function useComAtraso(valor: string, ms: number) {
  const [atrasado, setAtrasado] = useState(valor)
  useEffect(() => {
    const espera = setTimeout(() => setAtrasado(valor), ms)
    return () => clearTimeout(espera)
  }, [valor, ms])
  return atrasado
}
