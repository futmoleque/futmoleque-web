import { Fragment } from 'react'
import type { JogadorNoJogo } from './api.ts'

type Props = {
  jogador: Pick<JogadorNoJogo, 'nome' | 'nomeCompleto'> & { semConta?: boolean }
  /** Antes do nome completo: Organizador, Admin, Convidado... */
  papel?: string
  /** Antes do apelido (ex.: "1º · " na espera). */
  prefixo?: string
}

/** O apelido não tem espaços: se não couber, a linha quebra depois do "_". */
const comQuebras = (nome: string) =>
  nome.split(/(?<=_)/).map((parte, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {parte}
    </Fragment>
  ))

/** Apelido e, embaixo, o papel e o nome completo; quem não está no app só tem o nome, com o selo. */
export default function NomeDoJogador({ jogador, papel, prefixo = '' }: Props) {
  return (
    <span className="nome-do-jogador">
      <strong>
        {prefixo}
        {comQuebras(jogador.nome)}
      </strong>
      {jogador.semConta ? (
        <small className="nome-do-jogador__sem-conta">Sem conta</small>
      ) : (
        <small>
          {papel && <span className="nome-do-jogador__papel">{papel} · </span>}
          {jogador.nomeCompleto}
        </small>
      )}
    </span>
  )
}
