import type { MembroDoMensal } from './api.ts'
import EstadoDaLista from './EstadoDaLista.tsx'
import LinhaDoJogador from './LinhaDoJogador.tsx'
import type { AcaoDoMenu } from './MenuDaLinha.tsx'

type Consulta = { isPending: boolean; isError: boolean; refetch: () => unknown; data?: MembroDoMensal[] }

type Props = {
  consulta: Consulta
  total: number
  /** Só para admin: o menu ⋮ de cada mensalista (remover e tornar ou tirar admin). */
  acoesDe?: (membro: MembroDoMensal) => AcaoDoMenu[]
}

const SELO_DO_MENSALISTA = { texto: 'Mensalista', tom: 'azul' }

/** Quem já entrou no mensal, na mesma linha de jogador da página do jogo: organizador com coroa, admins e mensalistas. */
export default function ListaDeMembros({ consulta, total, acoesDe }: Props) {
  return (
    <section className="lista-de-membros" aria-label="Mensalistas">
      <h2 className="lista-de-membros__titulo">
        Mensalistas <span className="selo selo--escuro">{total}</span>
      </h2>
      <EstadoDaLista consulta={consulta} vazia={!consulta.data?.length} marca="pessoas" ajuda="Ninguém entrou ainda. Mande o link no grupo da pelada.">
        <ul className="lista-de-membros__itens">
          {consulta.data?.map((membro) => (
            <LinhaDoJogador
              key={membro.id}
              nome={membro.nome}
              posicao={membro.posicao}
              organizador={membro.papel === 'organizador'}
              administrador={membro.papel === 'administrador'}
              selo={membro.papel === 'mensalista' ? SELO_DO_MENSALISTA : undefined}
              acoes={acoesDe?.(membro)}
            />
          ))}
        </ul>
      </EstadoDaLista>
    </section>
  )
}
