import { useId } from 'react'
import Contorno from '../cartinha/Contorno.tsx'
import { useFotoDoJogador } from '../cartinha/foto.ts'
import Silhueta from '../cartinha/Silhueta.tsx'
import Escudo from '../componentes/Escudo.tsx'
import type { JogadorNoJogo } from './api.ts'
import { iniciais } from './detalhes.ts'

export type TomDaCarta = 'padrao' | 'ouro' | 'prata' | 'bronze'

type Props = {
  nome: string
  posicao?: JogadorNoJogo['posicao']
  tom?: TomDaCarta
  /** De quem é a foto; sem jogador (carta ainda secreta), a silhueta. */
  jogador?: { usuarioId: string; foto?: string | null }
}

/** Carta simples da partida: foto ou iniciais, posição e nome, com o contorno no metal do lugar. O tamanho vem de --largura-da-carta. */
export default function CartaDaPartida({ nome, posicao, tom = 'padrao', jogador }: Props) {
  const recorte = `carta-${useId().replaceAll(':', '')}`
  const foto = useFotoDoJogador(jogador?.usuarioId ?? '', jogador?.foto).data
  return (
    <figure className={`carta carta--${tom}`} style={{ ['--recorte' as string]: `url(#${recorte})` }}>
      <Contorno id={recorte} />
      <div className="carta__moldura">
        <div className="carta__miolo">
          <div className="carta__imagem" aria-hidden="true">
            {!jogador ? <Silhueta /> : foto ? <img src={foto} alt="" draggable={false} /> : <span className="carta__iniciais">{iniciais(nome)}</span>}
          </div>
          {posicao && <span className="carta__posicao">{posicao}</span>}
          <figcaption className="carta__nome">{nome}</figcaption>
          <Escudo className="carta__escudo" />
        </div>
      </div>
    </figure>
  )
}
