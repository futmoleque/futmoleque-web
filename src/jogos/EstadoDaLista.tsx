import type { ReactNode } from 'react'
import Icone, { type NomeDoIcone } from '../componentes/Icone.tsx'

type Consulta = { isPending: boolean; isError: boolean; refetch: () => unknown }

type Props = {
  consulta: Consulta
  vazia: boolean
  /** Estado vazio: ícone em marca-d'água, texto de ajuda e, se houver, um selo. */
  marca: NomeDoIcone
  ajuda: ReactNode
  selo?: string
  /** Vazio numa linha só: ícone e texto alinhados no meio, sem a caixa grande. */
  compacta?: boolean
  children: ReactNode
}

/** Carregando, erro amigável (com Tentar de novo), vazio ou a lista. */
export default function EstadoDaLista({ consulta, vazia, marca, ajuda, selo, compacta = false, children }: Props) {
  if (consulta.isPending) return <p className="estado-da-lista">Carregando...</p>
  if (consulta.isError)
    return (
      <div className="estado-da-lista estado-da-lista--erro" role="alert">
        <p>Não deu para carregar agora. Tente de novo em instantes.</p>
        <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => consulta.refetch()}>
          Tentar de novo
        </button>
      </div>
    )
  if (vazia)
    return (
      <div className={compacta ? 'estado-da-lista estado-da-lista--compacta' : 'estado-da-lista estado-da-lista--vazia'}>
        <Icone nome={marca} className="estado-da-lista__marca" />
        <p>{ajuda}</p>
        {selo && <span className="selo selo--escuro">{selo}</span>}
      </div>
    )
  return <>{children}</>
}
