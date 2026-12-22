import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { useRankingDoAno } from './api.ts'
import { formatarNota } from './avaliacao.ts'
import Avatar from './Avatar.tsx'

const METAIS = ['ouro', 'prata', 'bronze'] as const

/** Linha "Ranking do ano" do mensal, com as notas dos três primeiros (lugar vazio enquanto não houver). */
export default function ResumoDoRanking({ mensalId }: { mensalId: string }) {
  const primeiros = useRankingDoAno(mensalId).data?.rankings.nota ?? []
  return (
    <Link to={`/mensais/${mensalId}/ranking`} className="resumo-do-ranking">
      <span className="resumo-do-ranking__titulo">
        <Icone nome="estrela" />
        <span>Ranking do ano</span>
        <Icone nome="avancar" />
      </span>
      <span className="resumo-do-ranking__primeiros">
        {METAIS.map((metal, indice) => {
          const linha = primeiros[indice]
          return (
            <span key={metal} className="resumo-do-ranking__lugar">
              {linha ? <Avatar usuarioId={linha.usuarioId} nome={linha.nome} foto={linha.fotoAtualizadaEm} /> : <span className="foto-do-jogador" />}
              <span>
                <b className={`medalha medalha--${metal}`}>#{indice + 1}</b>
                {linha && <span className="visualmente-oculto"> {linha.nome}, nota </span>}
                <small>{linha ? formatarNota(linha.valor) : '-'}</small>
              </span>
            </span>
          )
        })}
      </span>
    </Link>
  )
}
