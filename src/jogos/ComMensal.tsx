import type { ReactNode } from 'react'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useMensal, type Mensal } from './api.ts'
import Indisponivel from './Indisponivel.tsx'

/** Busca o mensal para uma tela cheia dele; enquanto carrega ou se não der, uma tela com o X para sair. */
export default function ComMensal({ id, children }: { id: string; children: (mensal: Mensal) => ReactNode }) {
  const mensal = useMensal(id)
  if (mensal.data) return children(mensal.data)
  return (
    <TelaCheia titulo="Mensal">
      {mensal.isError ? <Indisponivel oQue="Mensal" erro={mensal.error} tentarDeNovo={() => mensal.refetch()} /> : <p className="carregando">Carregando...</p>}
    </TelaCheia>
  )
}
