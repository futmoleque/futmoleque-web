import { Navigate, useParams, useSearchParams } from 'react-router'
import Abas, { PainelDaAba } from '../componentes/Abas.tsx'
import type { Jogo } from '../jogos/api.ts'
import CabecaDoJogo from '../jogos/CabecaDoJogo.tsx'
import ComJogo from '../jogos/ComJogo.tsx'
import EstatisticasDoJogo from '../jogos/EstatisticasDoJogo.tsx'
import InfoDoJogo from '../jogos/InfoDoJogo.tsx'
import JogadoresDoJogo from '../jogos/JogadoresDoJogo.tsx'
import { useMomentoDaPagina } from '../jogos/useMomentoDoJogo.ts'

const ABAS = [
  { id: 'info', rotulo: 'Info' },
  { id: 'jogadores', rotulo: 'Jogadores' },
  { id: 'estatisticas', rotulo: 'Estatísticas' },
] as const

type AbaDoJogo = (typeof ABAS)[number]['id']

/** /jogos/:id: a capa e três abas (a aba fica na URL, ?aba=jogadores), que ficam presas no topo ao rolar. */
export default function PaginaDoJogo() {
  const { id = '' } = useParams()
  const [parametros] = useSearchParams()
  return (
    <ComJogo id={id}>
      {(jogo) => {
        const tela = telaDoLinkAntigo(parametros.get('aba'), jogo)
        return tela ? <Navigate to={`/jogos/${id}/${tela}`} replace /> : <AbasDoJogo jogo={jogo} />
      }}
    </ComJogo>
  )
}

/** ?aba=avaliacao e ?aba=resultados já foram abas: levam à tela que existir agora (ou à Info). */
function telaDoLinkAntigo(aba: string | null, jogo: Jogo) {
  if (aba !== 'avaliacao' && aba !== 'resultados') return null
  if (jogo.avaliacao.fase === 'aberta') return 'avaliar'
  return jogo.avaliacao.fase === 'publicada' ? 'resultados' : null
}

function useAbaNaUrl() {
  const [parametros, setParametros] = useSearchParams()
  const aba: AbaDoJogo = ABAS.find(({ id }) => id === parametros.get('aba'))?.id ?? 'info'
  const trocar = (nova: AbaDoJogo) => setParametros(nova === 'info' ? {} : { aba: nova }, { replace: true })
  return [aba, trocar] as const
}

function AbasDoJogo({ jogo }: { jogo: Jogo }) {
  const [aba, trocarAba] = useAbaNaUrl()
  const momento = useMomentoDaPagina(jogo)
  const antes = momento.tipo === 'convite' || momento.tipo === 'antes'
  const podeGerir = jogo.souAdministrador && (antes || momento.tipo === 'aoVivo')
  const verEstatisticas = () => trocarAba('estatisticas')

  return (
    <article className="pagina-do-jogo">
      <CabecaDoJogo jogo={jogo} comMenu={jogo.souAdministrador && antes} />
      <div className="pagina-do-jogo__abas">
        <Abas rotulo="Seções do jogo" prefixo="jogo" ativa={aba} aoTrocar={trocarAba} abas={ABAS} />
      </div>
      <PainelDaAba prefixo="jogo" aba={aba} className="pagina-do-jogo__painel">
        {aba === 'info' && <InfoDoJogo jogo={jogo} momento={momento} verJogadores={() => trocarAba('jogadores')} verEstatisticas={verEstatisticas} />}
        {aba === 'jogadores' && <JogadoresDoJogo jogo={jogo} podeGerir={podeGerir} />}
        {aba === 'estatisticas' && <EstatisticasDoJogo jogo={jogo} momento={momento} />}
      </PainelDaAba>
    </article>
  )
}
