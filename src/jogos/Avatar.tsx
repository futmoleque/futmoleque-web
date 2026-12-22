import { useFotoDoJogador } from '../cartinha/foto.ts'
import type { JogadorNoJogo } from './api.ts'
import { iniciais } from './detalhes.ts'

type Props = {
  usuarioId: string
  nome: string
  /** O fotoAtualizadaEm do jogador: sem ele, as iniciais. */
  foto?: string | null
  /** O selo dourado embaixo. */
  posicao?: JogadorNoJogo['posicao']
}

/** Foto ou iniciais do jogador num quadrado arredondado, com o selo da posição. */
export default function Avatar({ usuarioId, nome, foto, posicao }: Props) {
  const imagem = useFotoDoJogador(usuarioId, foto).data
  return (
    <span className="foto-do-jogador" aria-hidden="true">
      {imagem ? <img src={imagem} alt="" className="foto-do-jogador__imagem" /> : <span className="foto-do-jogador__iniciais">{iniciais(nome)}</span>}
      {posicao && <span className="foto-do-jogador__posicao">{posicao}</span>}
    </span>
  )
}
