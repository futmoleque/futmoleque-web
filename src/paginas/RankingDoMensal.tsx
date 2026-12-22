import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Icone from '../componentes/Icone.tsx'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useMensal, useRankingDoAno } from '../jogos/api.ts'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import ListasDoRanking from '../jogos/ListasDoRanking.tsx'
import { anoDoEndereco, PRIMEIRO_ANO } from '../jogos/resultado.ts'

/** /mensais/:id/ranking?ano=2026: as partidas publicadas do ano somadas (a nota é a média). */
export default function RankingDoMensal() {
  const { id = '' } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const [anoAtual] = useState(() => new Date().getFullYear())
  const ano = anoDoEndereco(parametros.get('ano'), anoAtual)
  const mensal = useMensal(id)
  const ranking = useRankingDoAno(id, ano)
  const partidas = Number(ranking.data?.partidas ?? 0)

  if (ranking.error instanceof ErroDaApi && ranking.error.status === 404) return <MensalNaoEncontrado />
  return (
    <TelaCheia titulo="Ranking do ano" larga>
      <header className="ranking-do-ano__cabeca">
        <div className="ranking-do-ano__nome">
          <h2>{mensal.data?.nome}</h2>
          <p role="status">{ranking.data && rotuloDasPartidas(partidas)}</p>
        </div>
        <TrocaDeAno ano={ano} ultimo={anoAtual} aoTrocar={(novo) => setParametros({ ano: String(novo) }, { replace: true })} />
      </header>
      <EstadoDaLista consulta={ranking} vazia={partidas === 0} marca="coroa" ajuda={`Nenhuma partida com ranking publicado em ${ano}. Depois da primeira, a classificação aparece aqui.`}>
        {ranking.data && <ListasDoRanking rankings={ranking.data.rankings} />}
      </EstadoDaLista>
    </TelaCheia>
  )
}

const rotuloDasPartidas = (partidas: number) => (partidas === 1 ? '1 partida' : `${partidas} partidas`)

function TrocaDeAno({ ano, ultimo, aoTrocar }: { ano: number; ultimo: number; aoTrocar: (ano: number) => void }) {
  return (
    <div className="troca-de-ano" role="group" aria-label="Ano do ranking">
      <button type="button" className="botao-de-icone" aria-label="Ano anterior" disabled={ano <= PRIMEIRO_ANO} onClick={() => aoTrocar(ano - 1)}>
        <Icone nome="voltar" />
      </button>
      <strong aria-live="polite">{ano}</strong>
      <button type="button" className="botao-de-icone" aria-label="Próximo ano" disabled={ano >= ultimo} onClick={() => aoTrocar(ano + 1)}>
        <Icone nome="avancar" />
      </button>
    </div>
  )
}

const MensalNaoEncontrado = () => (
  <TelaCheia titulo="Ranking do ano">
    <section className="cartao cartao-de-aviso" role="alert">
      <h2>Mensal não encontrado</h2>
      <p>Esse mensal não existe ou você não participa dele.</p>
    </section>
  </TelaCheia>
)
