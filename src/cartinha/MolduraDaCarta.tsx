import { useId, type CSSProperties, type ReactNode } from 'react'
import Escudo from '../componentes/Escudo.tsx'
import Contorno from './Contorno.tsx'
import Silhueta from './Silhueta.tsx'

export type NumeroDaCarta = { sigla: string; valor: number }

type Props = {
  /** Metal ou prêmio: vira a classe cartinha--{tipo}. */
  tipo: string
  rotulo: string
  /** O número grande no alto. */
  destaque: number | string
  posicao?: string | null
  nome: string
  foto?: string | null
  numeros: NumeroDaCarta[]
  rodape: string
  /** Fora do recorte da carta (raios, coroa). */
  enfeites?: ReactNode
  /** Por dentro da carta, atrás do texto (rachaduras). */
  marcas?: ReactNode
}

/** O desenho comum da cartinha e das cartas de prêmio. Tudo escala com a largura (--largura-da-cartinha). */
export default function MolduraDaCarta({ tipo, rotulo, destaque, posicao, nome, foto, numeros, rodape, enfeites, marcas }: Props) {
  const recorte = `contorno-${useId().replaceAll(':', '')}`
  return (
    <figure className={`cartinha cartinha--${tipo}`} style={{ ['--recorte' as string]: `url(#${recorte})` }} aria-label={rotulo}>
      <Contorno id={recorte} />
      {enfeites}
      <div className="cartinha__moldura">
        <div className="cartinha__miolo">
          {marcas}
          <div className="cartinha__topo">
            <strong className="cartinha__geral">{destaque}</strong>
            {posicao && <span className="cartinha__posicao">{posicao}</span>}
            <Escudo className="cartinha__escudo" />
          </div>
          <div className="cartinha__foto">{foto ? <img src={foto} alt="" draggable={false} /> : <Silhueta />}</div>
          <figcaption className="cartinha__nomes">
            <span className="cartinha__nome-na-carta" style={{ '--letras': nome.length } as CSSProperties}>{nome}</span>
          </figcaption>
          {numeros.length > 0 && (
            <dl className="cartinha__atributos">
              {numeros.map(({ sigla, valor }) => (
                <div key={sigla}>
                  <dt>{sigla}</dt>
                  <dd>{valor}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="cartinha__rodape">{rodape}</p>
        </div>
      </div>
    </figure>
  )
}
