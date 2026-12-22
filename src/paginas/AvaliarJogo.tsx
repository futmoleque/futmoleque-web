import { useParams } from 'react-router'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useAvaliacao, type Jogo } from '../jogos/api.ts'
import AvaliacaoIndisponivel from '../jogos/AvaliacaoIndisponivel.tsx'
import ComJogo from '../jogos/ComJogo.tsx'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import EtapasDaAvaliacao from '../jogos/EtapasDaAvaliacao.tsx'
import { useMomentoDaPagina } from '../jogos/useMomentoDoJogo.ts'

/** /jogos/:id/avaliar */
export default function AvaliarJogo() {
  const { id = '' } = useParams()
  return <ComJogo id={id}>{(jogo) => <Avaliacao key={jogo.id} jogo={jogo} />}</ComJogo>
}

/** As etapas para quem jogou, com a avaliação aberta; para os outros, por que não dá para avaliar. */
function Avaliacao({ jogo }: { jogo: Jogo }) {
  const consulta = useAvaliacao(jogo.id)
  // Com a tela aberta, busca de novo quando o prazo vence.
  useMomentoDaPagina(jogo)
  const avaliacao = consulta.data
  if (!avaliacao)
    return (
      <TelaCheia titulo="Avaliação" palco>
        <EstadoDaLista consulta={consulta} vazia={false} marca="bola" ajuda="">
          {null}
        </EstadoDaLista>
      </TelaCheia>
    )
  const eu = avaliacao.participantes.find((participante) => participante.souEu)
  if (avaliacao.fase !== 'aberta' || !eu) return <AvaliacaoIndisponivel jogo={jogo} fase={avaliacao.fase} />
  return <EtapasDaAvaliacao jogo={jogo} avaliacao={avaliacao} eu={eu} />
}
