import type { ReactNode } from 'react'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useJogo, type Jogo } from './api.ts'
import Indisponivel from './Indisponivel.tsx'

/** Busca o jogo para uma tela dele; enquanto carrega ou se não der, uma tela com o X para sair. */
export default function ComJogo({ id, children }: { id: string; children: (jogo: Jogo) => ReactNode }) {
  const jogo = useJogo(id)
  if (jogo.data) return children(jogo.data)
  return (
    <TelaCheia titulo="Jogo">
      {jogo.isError ? <Indisponivel oQue="Jogo" erro={jogo.error} tentarDeNovo={() => jogo.refetch()} /> : <p className="carregando">Carregando...</p>}
    </TelaCheia>
  )
}
