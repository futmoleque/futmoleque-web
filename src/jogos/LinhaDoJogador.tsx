import { useState } from 'react'
import Chave from '../componentes/Chave.tsx'
import Icone from '../componentes/Icone.tsx'
import type { JogadorNoJogo } from './api.ts'
import { rotuloDaPosicao } from './detalhes.ts'
import MenuDaLinha, { type AcaoDoMenu } from './MenuDaLinha.tsx'

export type Remover = { rotulo: string; pergunta: string; executar: () => void }

type Props = {
  nome: string
  posicao: JogadorNoJogo['posicao']
  /** Antes do nome (ex.: "1º · " na espera). */
  prefixo?: string
  organizador: boolean
  administrador: boolean
  /** Selo de origem (Mensalista, Convidado), fora o do organizador. */
  selo?: { texto: string; tom: string }
  /** Só para admin: a presença (ligada = confirmado). */
  chave?: { ligada: boolean; aoTrocar: (ligada: boolean) => void; ocupada: boolean }
  /** Só para admin: o botão de remover, que confirma antes (o organizador não sai). */
  remover?: Remover
  /** Só para admin: o menu ⋮ (sem ações, sem menu). */
  acoes?: AcaoDoMenu[]
}

/** Linha de um jogador no jogo ou no mensal: inicial, nome, posição e selos embaixo do nome e, para admin, a chave, remover e o menu ⋮. */
export default function LinhaDoJogador({ nome, posicao, prefixo = '', organizador, administrador, selo, chave, remover, acoes = [] }: Props) {
  const [confirmando, setConfirmando] = useState(false)

  return (
    <li className="jogador-no-jogo">
      <span className="jogador-no-jogo__inicial" aria-hidden="true">
        {nome.charAt(0)}
      </span>
      <div className="jogador-no-jogo__nome">
        <strong>
          {prefixo}
          {nome}
        </strong>
        <span className="jogador-no-jogo__detalhe">
          <small>{rotuloDaPosicao(posicao)}</small>
          <SelosDoJogador organizador={organizador} administrador={administrador} selo={selo} />
        </span>
      </div>
      {(chave || remover || acoes.length > 0) && (
        <div className="jogador-no-jogo__controles">
          {chave && <Chave ligada={chave.ligada} rotulo={`Presença de ${nome}`} aoTrocar={chave.aoTrocar} ocupada={chave.ocupada} />}
          {remover && (
            <button
              type="button"
              className="jogador-no-jogo__remover"
              aria-label={`${remover.rotulo}: ${nome}`}
              title={remover.rotulo}
              aria-expanded={confirmando}
              onClick={() => setConfirmando(!confirmando)}
            >
              <Icone nome="remover" />
            </button>
          )}
          {acoes.length > 0 && <MenuDaLinha nome={nome} acoes={acoes} />}
        </div>
      )}
      {remover && confirmando && (
        <div className="jogador-no-jogo__confirmar" role="group" aria-label={remover.pergunta}>
          <p>{remover.pergunta}</p>
          <button
            type="button"
            className="botao botao--pequeno botao--perigo"
            onClick={() => {
              remover.executar()
              setConfirmando(false)
            }}
          >
            Sim, remover
          </button>
          <button type="button" className="botao botao--pequeno botao--secundario" onClick={() => setConfirmando(false)}>
            Voltar
          </button>
        </div>
      )}
    </li>
  )
}

function SelosDoJogador({ organizador, administrador, selo }: Pick<Props, 'organizador' | 'administrador' | 'selo'>) {
  return (
    <span className="jogador-no-jogo__selos">
      {organizador ? (
        <span className="selo selo--dourado selo--com-icone">
          <Icone nome="coroa" className="icone icone--mini" />
          Organizador
        </span>
      ) : (
        <>
          {administrador && <span className="selo selo--admin">Admin</span>}
          {selo && <span className={`selo selo--${selo.tom}`}>{selo.texto}</span>}
        </>
      )}
    </span>
  )
}
