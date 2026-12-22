import type { MembroDoMensal } from './api.ts'
import EstadoDaLista from './EstadoDaLista.tsx'
import LinhaDoJogador, { type Remover } from './LinhaDoJogador.tsx'
import type { AcaoDoMenu } from './MenuDaLinha.tsx'

type Consulta = { isPending: boolean; isError: boolean; refetch: () => unknown; data?: MembroDoMensal[] }

type Props = {
  consulta: Consulta
  total: number
  /** Só para admin: o botão de remover e o menu ⋮ (tornar ou tirar admin) de cada mensalista. */
  gestao?: { removerDe: (membro: MembroDoMensal) => Remover | undefined; acoesDe: (membro: MembroDoMensal) => AcaoDoMenu[] }
  /** Sem o título "Mensalistas" (quando quem usa já tem o seu, como a página do mensal). */
  semTitulo?: boolean
}

const PAPEIS = { organizador: 'Organizador', administrador: 'Admin', mensalista: undefined }

/** Quem já entrou no mensal, na mesma linha de jogador da página do jogo: organizador com coroa, admins e mensalistas. */
export default function ListaDeMembros({ consulta, total, gestao, semTitulo }: Props) {
  return (
    <section className="lista-de-membros" aria-label="Mensalistas">
      {!semTitulo && (
        <h2 className="lista-de-membros__titulo">
          Mensalistas <span className="selo selo--escuro">{total}</span>
        </h2>
      )}
      <EstadoDaLista consulta={consulta} vazia={!consulta.data?.length} marca="pessoas" ajuda="Ninguém entrou ainda. Mande o link no grupo da pelada.">
        <ul className="lista-de-membros__itens">
          {consulta.data?.map((membro) => (
            <LinhaDoJogador
              key={membro.id}
              jogador={membro}
              papel={PAPEIS[membro.papel]}
              remover={gestao?.removerDe(membro)}
              acoes={gestao?.acoesDe(membro)}
            />
          ))}
        </ul>
      </EstadoDaLista>
    </section>
  )
}
