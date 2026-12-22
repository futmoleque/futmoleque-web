import { useEffect } from 'react'
import { useLocation, useNavigate, useNavigationType, type NavigationType } from 'react-router'
import { voltaDe } from './telas.ts'

type Entrada = { chave: string; caminho: string }
export type Historico = { entradas: Entrada[]; atual: number }

const GUARDADO = 'futmoleque.historico'
const VAZIO: Historico = { entradas: [], atual: -1 }

/** O histórico depois de uma navegação. O navegador não deixa ler o dele, então o app guarda o seu. */
export function registrar({ entradas, atual }: Historico, tipo: `${NavigationType}`, entrada: Entrada): Historico {
  const igual = (outra?: Entrada) => outra?.chave === entrada.chave && outra.caminho === entrada.caminho
  if (igual(entradas[atual])) return { entradas, atual }
  if (tipo === 'PUSH') return { entradas: [...entradas.slice(0, atual + 1), entrada], atual: atual + 1 }
  if (tipo === 'REPLACE' && atual >= 0) return { entradas: entradas.with(atual, entrada), atual }
  const indice = entradas.findIndex(igual)
  return indice === -1 ? { entradas: [entrada], atual: 0 } : { entradas, atual: indice }
}

/** Fica no sessionStorage: vale por aba e continua depois de recarregar a página. */
function ler(): Historico {
  try {
    return JSON.parse(sessionStorage.getItem(GUARDADO) ?? '') as Historico
  } catch {
    return VAZIO
  }
}

/** Acompanha as telas abertas (uma vez, no Layout). */
export function useRegistrarTelas() {
  const { key: chave, pathname: caminho } = useLocation()
  const tipo = useNavigationType()

  useEffect(() => {
    sessionStorage.setItem(GUARDADO, JSON.stringify(registrar(ler(), tipo, { chave, caminho })))
  }, [tipo, chave, caminho])
}

/** A ação do botão Voltar e do X das telas cheias. */
export function useVoltar() {
  const caminho = useLocation().pathname
  const navegar = useNavigate()

  return () => {
    const { entradas, atual } = ler()
    const volta = voltaDe(caminho, entradas.slice(0, Math.max(atual, 0)).map((entrada) => entrada.caminho))
    if ('passos' in volta) navegar(volta.passos)
    else navegar(volta.caminho)
  }
}
