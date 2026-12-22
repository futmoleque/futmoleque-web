import { Navigate, useParams } from 'react-router'
import { useAgora } from '../componentes/useAgora.ts'
import type { Jogo } from '../jogos/api.ts'
import ComJogo from '../jogos/ComJogo.tsx'
import SepararTimes from '../jogos/SepararTimes.tsx'
import { separarJogadores } from '../jogos/detalhes.ts'
import { MINIMO_DE_TIMES } from '../jogos/times.ts'

/** /jogos/:id/times: só para admin, com 2 confirmados ou mais e até o fim do jogo; fora disso, a aba Jogadores. */
export default function TimesDoJogo() {
  const { id = '' } = useParams()
  return <ComJogo id={id}>{(jogo) => <TimesOuJogadores jogo={jogo} />}</ComJogo>
}

function TimesOuJogadores({ jogo }: { jogo: Jogo }) {
  const agora = useAgora(jogo.fim)
  const aberto = jogo.situacao !== 'cancelado' && agora < Date.parse(jogo.fim)
  const pode = jogo.souAdministrador && aberto && separarJogadores(jogo.jogadores).confirmados.length >= MINIMO_DE_TIMES
  return pode ? <SepararTimes jogo={jogo} /> : <Navigate to={`/jogos/${jogo.id}?aba=jogadores`} replace />
}
