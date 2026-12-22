import { useState } from 'react'
import Chave from '../componentes/Chave.tsx'
import type { JogadorNoJogo } from './api.ts'
import Avatar from './Avatar.tsx'
import MenuDaLinha, { type AcaoDoMenu } from './MenuDaLinha.tsx'

export type Remover = { rotulo: string; pergunta: string; executar: () => void }

type Props = {
  jogador: Pick<JogadorNoJogo, 'id' | 'nome' | 'nomeCompleto' | 'posicao' | 'fotoAtualizadaEm'>
  /** Antes do nome completo: Organizador, Admin, Convidado... */
  papel?: string
  /** Antes do apelido (ex.: "1º · " na espera). */
  prefixo?: string
  /** Só para admin: a presença (ligada = confirmado). */
  chave?: { ligada: boolean; aoTrocar: (ligada: boolean) => void; ocupada: boolean }
  /** Só para admin: remover, que confirma antes (o organizador não sai). */
  remover?: Remover
  /** Só para admin: as outras ações do menu ⋮. */
  acoes?: AcaoDoMenu[]
}

/** Linha de um jogador no jogo ou no mensal: foto com a posição, apelido, nome e papel e, para admin, a chave e o menu ⋮. */
export default function LinhaDoJogador({ jogador, papel, prefixo = '', chave, remover, acoes = [] }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  const { nome } = jogador
  const doMenu = remover ? [...acoes, { rotulo: remover.rotulo, executar: () => setConfirmando(true) }] : acoes

  return (
    <li className="linha-do-jogador">
      <Avatar usuarioId={jogador.id} nome={nome} foto={jogador.fotoAtualizadaEm} posicao={jogador.posicao} />
      <span className="nome-do-jogador">
        <strong>
          {prefixo}
          {nome}
        </strong>
        <small>
          {papel && <span className="nome-do-jogador__papel">{papel} · </span>}
          {jogador.nomeCompleto}
        </small>
      </span>
      {chave && <Chave ligada={chave.ligada} rotulo={`Presença de ${nome}`} aoTrocar={chave.aoTrocar} ocupada={chave.ocupada} />}
      {doMenu.length > 0 && <MenuDaLinha nome={nome} acoes={doMenu} />}
      {remover && confirmando && <ConfirmarRemocao remover={remover} aoFechar={() => setConfirmando(false)} />}
    </li>
  )
}

function ConfirmarRemocao({ remover, aoFechar }: { remover: Remover; aoFechar: () => void }) {
  return (
    <div className="linha-do-jogador__confirmar" role="group" aria-label={remover.pergunta}>
      <p>{remover.pergunta}</p>
      <button
        type="button"
        className="botao botao--pequeno botao--vermelho"
        onClick={() => {
          remover.executar()
          aoFechar()
        }}
      >
        Sim, remover
      </button>
      <button type="button" className="botao botao--pequeno botao--secundario" onClick={aoFechar}>
        Voltar
      </button>
    </div>
  )
}
