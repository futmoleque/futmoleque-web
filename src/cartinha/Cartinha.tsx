import type { Atributos } from '../cadastro/passos.ts'
import MolduraDaCarta from './MolduraDaCarta.tsx'
import { notaDoAtributo, notaGeral, pontosDos, ROTULOS_DA_CATEGORIA, type Categoria } from './notas.ts'

export type CartinhaProps = {
  categoria: Categoria
  /** O apelido ou o nome, como o jogador escolheu (textoDaCarta). */
  nomeNaCarta: string
  posicao?: string | null
  atributos?: Atributos | null
  foto?: string | null
  rodape: string
}

/** Cartinha do jogador, no metal da categoria: bronze, prata ou ouro, pelas partidas. */
export default function Cartinha({ categoria, nomeNaCarta, posicao, atributos, foto, rodape }: CartinhaProps) {
  return (
    <MolduraDaCarta
      tipo={categoria}
      rotulo={`Cartinha ${ROTULOS_DA_CATEGORIA[categoria]} de ${nomeNaCarta}`}
      destaque={notaGeral(atributos, posicao)}
      posicao={posicao}
      nome={nomeNaCarta}
      foto={foto}
      numeros={pontosDos(atributos).map(({ chave, sigla, pontos }) => ({ sigla, valor: notaDoAtributo(pontos, chave, posicao) }))}
      rodape={rodape}
    />
  )
}
