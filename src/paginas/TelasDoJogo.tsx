import { useParams } from 'react-router'
import TelaCheia from '../componentes/TelaCheia.tsx'
import ResultadosDoJogo from '../jogos/ResultadosDoJogo.tsx'

/** /jogos/:id/resultados */
export function ResultadosDaPartida() {
  const { id = '' } = useParams()
  return (
    <TelaCheia titulo="Resultados" larga>
      <ResultadosDoJogo jogoId={id} />
    </TelaCheia>
  )
}
