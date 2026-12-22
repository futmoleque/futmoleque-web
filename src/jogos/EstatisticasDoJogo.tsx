import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { BarraFixa, EstadoNaBarra } from '../componentes/TelaCheia.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'
import { useAvaliacao, useEstatisticas, useLancarEstatisticas, type Jogo } from './api.ts'
import CorrigirEstatisticas from './CorrigirEstatisticas.tsx'
import { separarJogadores } from './detalhes.ts'
import { FinalizarVotacao, PublicarRanking } from './FecharAvaliacao.tsx'
import EstadoDaLista from './EstadoDaLista.tsx'
import MeusNumeros from './MeusNumeros.tsx'
import { contagem, tempoQueFalta, type Momento } from './momento.ts'
import { linhasDaSumula } from './sumula.ts'
import SumulaAoVivo from './SumulaAoVivo.tsx'
import TabelaDaSumula from './TabelaDaSumula.tsx'

type Props = { jogo: Jogo; momento: Momento }

/** Aba Estatísticas: a espera, a súmula dos admins (até eles fecharem os números) e, na votação, a tabela com o passo da vez na barra. */
export default function EstatisticasDoJogo({ jogo, momento }: Props) {
  switch (momento.tipo) {
    case 'cancelado':
      return <Recado titulo="Jogo cancelado">Sem jogo, sem estatísticas.</Recado>
    case 'convite':
    case 'antes':
      return <AntesDoJogo falta={momento.falta} />
    case 'aoVivo':
      return jogo.souAdministrador ? <SumulaAoVivo jogo={jogo} /> : <Acompanhar jogo={jogo} />
    case 'lancamento':
      return jogo.souAdministrador ? <SumulaAoVivo jogo={jogo} lancamento={momento.falta} /> : <FechandoOsNumeros jogo={jogo} falta={momento.falta} />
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
        <p>Os admins marcam aqui os gols, assistências, defesas e desarmes de qualquer jogador. Você marca os seus.</p>
        <h3>Depois do jogo</h3>
        <p>Os admins fecham os números em até 1h30 e a votação abre: em até 24 horas, cada jogador confere os seus e avalia os outros. Depois sai o ranking.</p>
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

/** A tabela e quem mexe nela: as linhas com os toques por cima, a minha linha e o lançamento. */
function useSumula(jogo: Jogo) {
  const eu = usePerfilLogado().id
  const consulta = useEstatisticas(jogo.id, true)
  const { pendentes, lancar, erro } = useLancarEstatisticas(jogo.id)
  const linhas = linhasDaSumula(separarJogadores(jogo.jogadores).confirmados, consulta.data ?? [], pendentes)
  return { consulta, linhas, minha: linhas.find(({ usuarioId }) => usuarioId === eu), lancar, erro }
}

/** Quem não é admin, com o jogo rolando: os próprios contadores (se está jogando) e a tabela de todos. */
function Acompanhar({ jogo }: { jogo: Jogo }) {
  const { consulta, linhas, minha, lancar, erro } = useSumula(jogo)
  return (
    <>
      {minha && consulta.data && <MeusNumeros linha={minha} erro={erro} lancar={lancar} />}
      <p className="explicacao">{minha ? 'Os admins também marcam. Você confere os seus de novo na votação.' : 'Os admins e cada jogador marcam as estatísticas durante o jogo.'}</p>
      <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Nenhum jogador confirmado.">
        <TabelaDaSumula linhas={linhas} />
      </EstadoDaLista>
      <BarraFixa>
        <EstadoNaBarra>Jogo em andamento...</EstadoNaBarra>
      </BarraFixa>
    </>
  )
}

/** Quem não é admin espera os admins fecharem os números. */
function FechandoOsNumeros({ jogo, falta }: { jogo: Jogo; falta: number }) {
  const { consulta, linhas } = useSumula(jogo)
  return (
    <>
      <p className="explicacao">Os admins estão fechando os números. Quando a votação abrir, você confere os seus e avalia os outros.</p>
      <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Ninguém jogou esta partida.">
        <TabelaDaSumula linhas={linhas} />
      </EstadoDaLista>
      <BarraFixa>
        <EstadoNaBarra>Votação abre em até {contagem(falta)}</EstadoNaBarra>
      </BarraFixa>
    </>
  )
}

/** Da votação em diante: a tabela (os admins corrigem qualquer um até publicar; o jogador, os dele até a votação fechar) e, na barra, o passo da vez. */
function DepoisDoJogo({ jogo, momento }: Props) {
  const { consulta, linhas, minha, lancar, erro } = useSumula(jogo)
  const [corrigindo, setCorrigindo] = useState<string | null>(null)
  const votando = momento.tipo === 'avaliar' || momento.tipo === 'aguardando'
  const podeCorrigir = (usuarioId: string) => (jogo.souAdministrador ? momento.tipo !== 'publicado' : votando && usuarioId === minha?.usuarioId)
  const linha = linhas.find(({ usuarioId }) => usuarioId === corrigindo && podeCorrigir(usuarioId))

  return (
    <>
      <p className="explicacao">{explicacao(jogo, momento, Boolean(minha))}</p>
      <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Ninguém jogou esta partida.">
        <TabelaDaSumula linhas={linhas} comAvaliacao podeCorrigir={podeCorrigir} aoCorrigir={setCorrigindo} />
      </EstadoDaLista>
      {linha && <CorrigirEstatisticas linha={linha} erro={erro} lancar={lancar} aoFechar={() => setCorrigindo(null)} />}
      <BarraDoPosJogo jogo={jogo} momento={momento} />
    </>
  )
}

function explicacao(jogo: Jogo, momento: Momento, joguei: boolean) {
  if (momento.tipo === 'publicado') return 'O período de edição já foi encerrado. Confira o ranking final!'
  if (jogo.souAdministrador) return 'Toque no nome de um jogador para corrigir os números antes de publicar o ranking.'
  if (momento.tipo === 'aguardando' && joguei) return 'Toque no seu nome para corrigir os seus números até a votação fechar.'
  return 'Os números que os jogadores e os admins já marcaram.'
}

/** Quantos já votaram e, com o voto de todos, o botão de finalizar. */
function AndamentoDaVotacao({ jogoId, falta }: { jogoId: string; falta: number }) {
  const avaliacao = useAvaliacao(jogoId, true, true).data
  if (avaliacao?.podeEncerrar) return <FinalizarVotacao jogoId={jogoId} />
  return (
    <EstadoNaBarra>
      {avaliacao && `${avaliacao.avaliacoes} de ${avaliacao.avaliadores} votaram · `}fecha em {contagem(falta)}
    </EstadoNaBarra>
  )
}

function BarraDoPosJogo({ jogo, momento }: Props) {
  switch (momento.tipo) {
    case 'avaliar':
      return <BarraDeAvaliar jogoId={jogo.id} />
    case 'aguardando':
      return (
        <BarraFixa>
          {jogo.souAdministrador ? <AndamentoDaVotacao jogoId={jogo.id} falta={momento.falta} /> : <EstadoNaBarra>Votação fecha em {contagem(momento.falta)}</EstadoNaBarra>}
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
