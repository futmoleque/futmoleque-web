import { Link } from 'react-router'
import type { Jogo } from './api.ts'
import { BotaoCompartilharLista } from './Compartilhar.tsx'
import { avulsoSolto } from './detalhes.ts'
import { linkDoJogo, textoDaLista } from './divulgacao.ts'
import ListasDoJogo from './ListasDoJogo.tsx'
import SolicitacoesPendentes from './SolicitacoesPendentes.tsx'

type Props = {
  jogo: Jogo
  /** Admin, até o fim do jogo: convidar, chave da presença e menu ⋮. */
  podeGerir: boolean
}

/** Aba Jogadores: convidar, compartilhar a lista, quem quer entrar e as quatro listas. */
export default function JogadoresDoJogo({ jogo, podeGerir }: Props) {
  return (
    <div className="jogadores-do-jogo">
      <div className="jogadores-do-jogo__acoes">
        {podeGerir && (
          <Link to={`/jogos/${jogo.id}/convidar`} className="botao botao--grande botao--dourado">
            Convidar jogadores
          </Link>
        )}
        {jogo.situacao !== 'cancelado' && <BotaoCompartilharLista titulo={jogo.dados.nome} lista={textoDaLista(jogo, linkDoJogo(jogo.id))} />}
      </div>
      {podeGerir && avulsoSolto(jogo) && <SolicitacoesPendentes peladaId={jogo.id} />}
      <ListasDoJogo jogo={jogo} podeGerir={podeGerir} />
    </div>
  )
}
