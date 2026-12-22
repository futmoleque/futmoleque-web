import { Link } from 'react-router'
import { BarraFixa, EstadoNaBarra } from '../componentes/TelaCheia.tsx'
import type { Jogo } from './api.ts'
import { BotaoCompartilhar } from './Compartilhar.tsx'
import { divulgacaoDoJogo, linkDoJogo } from './divulgacao.ts'
import MinhaPresenca from './MinhaPresenca.tsx'
import type { Momento } from './momento.ts'

type Props = { jogo: Jogo; momento: Momento; verEstatisticas: () => void }

/** Barra fixa da Info: antes do jogo, a minha presença e Convidar (ou Compartilhar); depois, a ação ou o estado do momento. */
export default function BarraDaInfo({ jogo, momento, verEstatisticas }: Props) {
  switch (momento.tipo) {
    case 'convite':
    case 'antes':
      return (
        <BarraFixa>
          <MinhaPresenca jogo={jogo} />
          {jogo.souAdministrador ? (
            <Link to={`/jogos/${jogo.id}/convidar`} className="botao botao--grande botao--dourado">
              Convidar
            </Link>
          ) : (
            <BotaoCompartilhar divulgacao={divulgacaoDoJogo(jogo)} link={linkDoJogo(jogo.id)} className="botao botao--grande botao--dourado">
              Compartilhar
            </BotaoCompartilhar>
          )}
        </BarraFixa>
      )
    case 'aoVivo':
      return (
        <BarraFixa>
          <button type="button" className="botao botao--grande botao--dourado" onClick={verEstatisticas}>
            {jogo.souAdministrador || jogo.minhaPresenca?.resposta === 'vou' ? 'Marcar estatísticas' : 'Ver estatísticas'}
          </button>
        </BarraFixa>
      )
    case 'lancamento':
      return (
        <BarraFixa>
          <EstadoNaBarra>{jogo.souAdministrador ? 'Falta fechar as estatísticas' : 'Aguardando a votação...'}</EstadoNaBarra>
        </BarraFixa>
      )
    case 'avaliar':
      return (
        <BarraFixa>
          <EstadoNaBarra>Falta a sua avaliação</EstadoNaBarra>
        </BarraFixa>
      )
    case 'aguardando':
      return (
        <BarraFixa>
          <EstadoNaBarra>Aguardando os votos...</EstadoNaBarra>
        </BarraFixa>
      )
    case 'encerrada':
      return (
        <BarraFixa>
          <EstadoNaBarra>Aguardando o ranking...</EstadoNaBarra>
        </BarraFixa>
      )
    default:
      return null
  }
}
