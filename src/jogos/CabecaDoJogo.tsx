import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import type { Jogo } from './api.ts'
import CabecaComCapa from './CabecaComCapa.tsx'
import { BotaoCompartilhar } from './Compartilhar.tsx'
import { formatoDoJogo } from './detalhes.ts'
import { divulgacaoDoJogo, linkDoJogo } from './divulgacao.ts'
import MenuDoJogo from './MenuDoJogo.tsx'

/** Capa do jogo com compartilhar e o menu dos admins. */
export default function CabecaDoJogo({ jogo, comMenu }: { jogo: Jogo; comMenu: boolean }) {
  return (
    <CabecaComCapa
      nome={jogo.dados.nome}
      className="capa--do-jogo"
      acoes={
        <>
          {jogo.situacao !== 'cancelado' && (
            <BotaoCompartilhar divulgacao={divulgacaoDoJogo(jogo)} link={linkDoJogo(jogo.id)} rotulo="Compartilhar pelada" className="botao-de-icone">
              <Icone nome="compartilhar" />
            </BotaoCompartilhar>
          )}
          {comMenu && <MenuDoJogo jogo={jogo} />}
        </>
      }
      etiqueta={
        jogo.mensalId ? (
          <Link to={`/mensais/${jogo.mensalId}`} className="capa__etiqueta">
            Grupo mensal
          </Link>
        ) : (
          <span className="capa__etiqueta">Avulso</span>
        )
      }
    >
      {formatoDoJogo(jogo.dados)}
    </CabecaComCapa>
  )
}
