import { Link } from 'react-router'
import type { Jogo } from './api.ts'
import BarraDosJogadores from './BarraDosJogadores.tsx'
import { BotaoCompartilharLista } from './Compartilhar.tsx'
import { avulsoSolto, separarJogadores } from './detalhes.ts'
import { linkDoJogo, textoDaLista } from './divulgacao.ts'
import ListasDoJogo from './ListasDoJogo.tsx'
import SolicitacoesPendentes from './SolicitacoesPendentes.tsx'
import { textoDosTimes } from './times.ts'

type Props = {
  jogo: Jogo
  /** Admin, até o fim do jogo: convidar, chave da presença e menu ⋮. */
  podeGerir: boolean
}

/** Aba Jogadores: convidar, compartilhar a lista e os times, quem quer entrar, as quatro listas e a barra de separar times. */
export default function JogadoresDoJogo({ jogo, podeGerir }: Props) {
  const { confirmados } = separarJogadores(jogo.jogadores)
  const link = linkDoJogo(jogo.id)
  return (
    <>
      <div className="jogadores-do-jogo">
        <div className="jogadores-do-jogo__acoes">
          {podeGerir && (
            <Link to={`/jogos/${jogo.id}/convidar`} className="botao botao--grande botao--dourado">
              Convidar jogadores
            </Link>
          )}
          {jogo.situacao !== 'cancelado' && (
            <BotaoCompartilharLista titulo={jogo.dados.nome} lista={textoDaLista(jogo, link)}>
              Compartilhar lista de jogadores
            </BotaoCompartilharLista>
          )}
          {jogo.situacao !== 'cancelado' && confirmados.some((jogador) => jogador.time !== null) && (
            <BotaoCompartilharLista titulo={`Times: ${jogo.dados.nome}`} lista={textoDosTimes(jogo, link)}>
              Compartilhar times
            </BotaoCompartilharLista>
          )}
        </div>
        {podeGerir && avulsoSolto(jogo) && <SolicitacoesPendentes peladaId={jogo.id} />}
        <ListasDoJogo jogo={jogo} podeGerir={podeGerir} />
      </div>
      {podeGerir && <BarraDosJogadores jogoId={jogo.id} confirmados={confirmados.length} />}
    </>
  )
}
