import { useParams } from 'react-router'
import TelaCheia from '../componentes/TelaCheia.tsx'
import AvaliacaoDoJogo from '../jogos/AvaliacaoDoJogo.tsx'
import ComJogo from '../jogos/ComJogo.tsx'
import ConvidarNoJogo from '../jogos/ConvidarNoJogo.tsx'
import ResultadosDoJogo from '../jogos/ResultadosDoJogo.tsx'

/** /jogos/:id/convidar */
export function ConvidarParaOJogo() {
  const { id = '' } = useParams()
  return (
    <ComJogo id={id}>
      {(jogo) => (
        <TelaCheia titulo="Convidar jogadores">
          <ConvidarNoJogo jogo={jogo} />
        </TelaCheia>
      )}
    </ComJogo>
  )
}

/** /jogos/:id/avaliar */
export function AvaliarOJogo() {
  const { id = '' } = useParams()
  return (
    <ComJogo id={id}>
      {(jogo) => (
        <TelaCheia titulo="Avaliação" larga>
          <AvaliacaoDoJogo jogo={jogo} />
        </TelaCheia>
      )}
    </ComJogo>
  )
}

/** /jogos/:id/resultados */
export function ResultadosDaPartida() {
  const { id = '' } = useParams()
  return (
    <TelaCheia titulo="Resultados" larga>
      <ResultadosDoJogo jogoId={id} />
    </TelaCheia>
  )
}
