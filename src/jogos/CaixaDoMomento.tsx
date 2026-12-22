import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useAvaliacao, type Jogo } from './api.ts'
import { partesDe } from './formato.ts'
import { contagem, tempoQueFalta, type Momento } from './momento.ts'
import { RelogioDoJogo } from './RelogioDoJogo.tsx'
import { useRelogioDoJogo } from './useRelogioDoJogo.ts'

type Props = { jogo: Jogo; momento: Momento; verEstatisticas: () => void }

/** No alto da Info: o que acontece agora com o jogo, do "faltam" ao ranking, e o "Saiba mais" dos prazos. */
export default function CaixaDoMomento({ jogo, momento, verEstatisticas }: Props) {
  const [explicando, setExplicando] = useState(false)
  if (momento.tipo === 'cancelado')
    return (
      <p className="aviso aviso--erro" role="status">
        Jogo cancelado
      </p>
    )
  return (
    <section className="bloco momento" aria-label="Momento do jogo">
      <Agora jogo={jogo} momento={momento} verEstatisticas={verEstatisticas} />
      <button type="button" className="link-da-tela" onClick={() => setExplicando(true)}>
        Saiba mais
        <Icone nome="avancar" />
      </button>
      {explicando && <ComoFunciona aoFechar={() => setExplicando(false)} />}
    </section>
  )
}

function Agora({ jogo, momento, verEstatisticas }: Props) {
  switch (momento.tipo) {
    case 'convite':
    case 'antes':
      return <Contagem>{tempoQueFalta(momento.falta)} para marcar estatísticas...</Contagem>
    case 'aoVivo':
      return (
        <>
          <AoVivo jogo={jogo} />
          <button type="button" className="botao botao--grande botao--contorno-dourado" onClick={verEstatisticas}>
            {jogo.souAdministrador ? 'Abrir súmula' : 'Acompanhar estatísticas'}
          </button>
        </>
      )
    case 'lancamento':
      return (
        <>
          <Contagem>{contagem(momento.falta)} para a votação abrir...</Contagem>
          {jogo.souAdministrador && (
            <button type="button" className="botao botao--grande botao--contorno-dourado" onClick={verEstatisticas}>
              Lançar estatísticas
            </button>
          )}
        </>
      )
    case 'avaliar':
      return (
        <Link to={`/jogos/${jogo.id}/avaliar`} className="botao botao--grande botao--contorno-dourado">
          Avaliar jogadores
        </Link>
      )
    case 'aguardando':
      return (
        <>
          <Contagem>{contagem(momento.falta)} para publicação do ranking...</Contagem>
          <ReverAvaliacao jogoId={jogo.id} />
        </>
      )
    case 'encerrada':
      return <Contagem>{contagem(momento.falta)} para publicação do ranking...</Contagem>
    case 'publicado':
      return (
        <Link to={`/jogos/${jogo.id}/resultados`} className="botao botao--grande botao--contorno-dourado">
          Ver ranking
        </Link>
      )
    default:
      return <Contagem>Jogo encerrado</Contagem>
  }
}

const Contagem = ({ children }: { children: ReactNode }) => <p className="momento__contagem">{children}</p>

/** Quem já avaliou pode mudar até a votação fechar. */
function ReverAvaliacao({ jogoId }: { jogoId: string }) {
  if (!useAvaliacao(jogoId).data?.souParticipante) return null
  return (
    <Link to={`/jogos/${jogoId}/avaliar`} className="link-da-tela">
      Rever minha avaliação
      <Icone nome="avancar" />
    </Link>
  )
}

function AoVivo({ jogo }: { jogo: Jogo }) {
  return <RelogioDoJogo estado={useRelogioDoJogo(jogo)} fimAs={partesDe(jogo.fim).hora} />
}

function ComoFunciona({ aoFechar }: { aoFechar: () => void }) {
  return (
    <Folha titulo="Estatísticas e avaliação" aoFechar={aoFechar}>
      <h3>Durante o jogo</h3>
      <p>Os admins marcam os gols, assistências, defesas e desarmes de qualquer jogador. Cada jogador marca os dele.</p>
      <h3>Depois do jogo</h3>
      <p>Os admins têm até 1h30 para fechar as estatísticas. Quando fecham, ou no fim desse prazo, a votação abre.</p>
      <h3>A votação</h3>
      <p>Quem jogou tem 24 horas para conferir as próprias estatísticas e dar até 5 estrelas aos outros. As notas são secretas.</p>
      <h3>O ranking</h3>
      <p>Quando todos votarem, um admin pode finalizar a votação e publicar o ranking. Se ninguém publicar, ele sai sozinho no fim das 24 horas.</p>
    </Folha>
  )
}
