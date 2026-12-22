import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { BarraFixa, EstadoNaBarra } from '../componentes/TelaCheia.tsx'
import { useEstatisticas, useLancarEstatisticas, type Jogo } from './api.ts'
import CorrigirEstatisticas from './CorrigirEstatisticas.tsx'
import { separarJogadores } from './detalhes.ts'
import { EncerrarAvaliacao, PublicarRanking } from './FecharAvaliacao.tsx'
import EstadoDaLista from './EstadoDaLista.tsx'
import { contagem, tempoQueFalta, type Momento } from './momento.ts'
import { linhasDaSumula } from './sumula.ts'
import SumulaAoVivo from './SumulaAoVivo.tsx'
import TabelaDaSumula from './TabelaDaSumula.tsx'

type Props = { jogo: Jogo; momento: Momento }

/** Aba Estatísticas: a espera, a súmula ao vivo dos admins e, depois do jogo, a tabela com o passo da vez na barra. */
export default function EstatisticasDoJogo({ jogo, momento }: Props) {
  switch (momento.tipo) {
    case 'cancelado':
      return <Recado titulo="Jogo cancelado">Sem jogo, sem estatísticas.</Recado>
    case 'convite':
    case 'antes':
      return <AntesDoJogo falta={momento.falta} />
    case 'aoVivo':
      return jogo.souAdministrador ? <SumulaAoVivo jogo={jogo} /> : <Acompanhar jogo={jogo} />
    case 'avaliar':
      return jogo.souAdministrador ? <DepoisDoJogo jogo={jogo} momento={momento} /> : <HoraDeAvaliar jogoId={jogo.id} />
    default:
      return <DepoisDoJogo jogo={jogo} momento={momento} />
  }
}

function Recado({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="recado">
      <h2>{titulo}</h2>
      <p>{children}</p>
    </section>
  )
}

function AntesDoJogo({ falta }: { falta: number }) {
  return (
    <>
      <section className="recado">
        <h2>Aguarde o início do jogo...</h2>
        <h3>Durante o jogo</h3>
        <p>Os admins marcam aqui os gols, assistências, defesas e desarmes de cada jogador, e todos acompanham.</p>
        <h3>Depois do jogo</h3>
        <p>Cada jogador confere os seus números e avalia os outros em até 24 horas. Depois sai o ranking da partida.</p>
      </section>
      <BarraFixa>
        <EstadoNaBarra>{tempoQueFalta(falta)} para o início do jogo...</EstadoNaBarra>
      </BarraFixa>
    </>
  )
}

function HoraDeAvaliar({ jogoId }: { jogoId: string }) {
  return (
    <>
      <Recado titulo="Período de avaliação...">Conte como foi o jogo, confira os seus números e avalie os outros jogadores. As notas são secretas.</Recado>
      <BarraDeAvaliar jogoId={jogoId} />
    </>
  )
}

const BarraDeAvaliar = ({ jogoId }: { jogoId: string }) => (
  <BarraFixa>
    <Link to={`/jogos/${jogoId}/avaliar`} className="botao botao--grande botao--dourado">
      Avaliar jogadores
    </Link>
  </BarraFixa>
)

function Acompanhar({ jogo }: { jogo: Jogo }) {
  const consulta = useEstatisticas(jogo.id, true)
  const linhas = linhasDaSumula(separarJogadores(jogo.jogadores).confirmados, consulta.data ?? [])
  return (
    <>
      <p className="explicacao">Os admins marcam as estatísticas durante o jogo.</p>
      <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Nenhum jogador confirmado.">
        <TabelaDaSumula linhas={linhas} />
      </EstadoDaLista>
      <BarraFixa>
        <EstadoNaBarra>Jogo em andamento...</EstadoNaBarra>
      </BarraFixa>
    </>
  )
}

/** Do fim do jogo em diante: a tabela (os admins corrigem até publicar) e, na barra, o passo da vez. */
function DepoisDoJogo({ jogo, momento }: Props) {
  const consulta = useEstatisticas(jogo.id, true)
  const { pendentes, lancar, erro } = useLancarEstatisticas(jogo.id)
  const [corrigindo, setCorrigindo] = useState<string | null>(null)
  const linhas = linhasDaSumula(separarJogadores(jogo.jogadores).confirmados, consulta.data ?? [], pendentes)
  const podeCorrigir = jogo.souAdministrador && momento.tipo !== 'publicado'
  const linha = linhas.find(({ usuarioId }) => usuarioId === corrigindo)

  return (
    <>
      <Explicacao jogo={jogo} momento={momento} />
      <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Ninguém jogou esta partida.">
        <TabelaDaSumula linhas={linhas} comAvaliacao aoCorrigir={podeCorrigir ? setCorrigindo : undefined} />
      </EstadoDaLista>
      {podeCorrigir && linha && <CorrigirEstatisticas linha={linha} erro={erro} lancar={lancar} aoFechar={() => setCorrigindo(null)} />}
      <BarraDoPosJogo jogo={jogo} momento={momento} />
    </>
  )
}

function Explicacao({ jogo, momento }: Props) {
  if (momento.tipo === 'publicado') return <p className="explicacao">O período de edição já foi encerrado. Confira o ranking final!</p>
  if (!jogo.souAdministrador) return <p className="explicacao">Os números que os jogadores e os admins já marcaram.</p>
  if (momento.tipo === 'avaliar' || momento.tipo === 'aguardando') return <EncerrarAvaliacao jogoId={jogo.id} />
  return <p className="explicacao">Toque no nome de um jogador para corrigir os números antes de publicar o ranking.</p>
}

function BarraDoPosJogo({ jogo, momento }: Props) {
  switch (momento.tipo) {
    case 'avaliar':
      return <BarraDeAvaliar jogoId={jogo.id} />
    case 'aguardando':
      return (
        <BarraFixa>
          <EstadoNaBarra>{jogo.souAdministrador ? `${contagem(momento.falta)} para o fim das avaliações...` : 'Ranking aguardando publicação'}</EstadoNaBarra>
        </BarraFixa>
      )
    case 'encerrada':
      return <BarraFixa>{jogo.souAdministrador ? <PublicarRanking jogoId={jogo.id} /> : <EstadoNaBarra>Ranking aguardando publicação</EstadoNaBarra>}</BarraFixa>
    case 'publicado':
      return (
        <BarraFixa>
          <Link to={`/jogos/${jogo.id}/resultados`} className="botao botao--grande botao--dourado">
            Ver ranking
            <Icone nome="avancar" className="icone icone--mini" />
          </Link>
        </BarraFixa>
      )
    default:
      return null
  }
}
