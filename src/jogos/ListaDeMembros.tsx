import type { MembroDoMensal } from './api.ts'
import EstadoDaLista from './EstadoDaLista.tsx'

type Consulta = { isPending: boolean; isError: boolean; refetch: () => unknown; data?: MembroDoMensal[] }

/** Quem já entrou no mensal: nome, posição e o selo do organizador. */
export default function ListaDeMembros({ consulta, total }: { consulta: Consulta; total: number }) {
  return (
    <section className="lista-de-membros" aria-label="Mensalistas">
      <h2 className="lista-de-membros__titulo">
        Mensalistas <span className="selo selo--escuro">{total}</span>
      </h2>
      <EstadoDaLista consulta={consulta} vazia={!consulta.data?.length} marca="pessoas" ajuda="Ninguém entrou ainda. Mande o link no grupo da pelada.">
        <ul className="lista-de-membros__itens">
          {consulta.data?.map((membro) => (
            <li key={membro.id}>
              <span className="avatar" aria-hidden="true">
                {membro.nome.charAt(0).toUpperCase()}
              </span>
              <strong>{membro.nome}</strong>
              {membro.posicao && <small>{membro.posicao}</small>}
              {membro.papel === 'organizador' && <span className="selo selo--ambar">Organizador</span>}
            </li>
          ))}
        </ul>
      </EstadoDaLista>
    </section>
  )
}
