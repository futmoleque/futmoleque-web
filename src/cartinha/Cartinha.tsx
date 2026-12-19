import { useId } from 'react'
import type { Atributos } from '../cadastro/passos.ts'
import Escudo from '../componentes/Escudo.tsx'
import { nomeCurto, notaDoAtributo, notaGeral, pontosDos, ROTULOS_DA_CATEGORIA, type Categoria } from './notas.ts'

export type CartinhaProps = {
  categoria: Categoria
  apelido: string
  nome: string
  posicao?: string | null
  atributos?: Atributos | null
  foto?: string | null
  rodape: string
}

/**
 * Contorno da carta (no modelo enviado em 19/12/2026): topo reto com os cantos em orelha, laterais retas e
 * a base que desce em curva até a ponta. Em unidades da caixa (0 a 1), para servir em qualquer tamanho.
 */
const CONTORNO =
  'M0.09,0.035 C0.09,0.012 0.11,0 0.14,0 L0.86,0 C0.89,0 0.91,0.012 0.91,0.035 C0.93,0.05 0.97,0.055 1,0.055 ' +
  'L1,0.83 C1,0.87 0.97,0.885 0.93,0.9 L0.56,0.985 C0.52,0.997 0.48,0.997 0.44,0.985 L0.07,0.9 C0.03,0.885 0,0.87 0,0.83 ' +
  'L0,0.055 C0.03,0.055 0.07,0.05 0.09,0.035 Z'

/**
 * Cartinha do jogador. O metal vem da categoria: bronze, prata ou ouro (pelas partidas) e a azul do melhor
 * da partida, com raios girando atrás. O tamanho vem da largura (--largura-da-cartinha).
 */
export default function Cartinha({ categoria, apelido, nome, posicao, atributos, foto, rodape }: CartinhaProps) {
  const recorte = `contorno-${useId().replaceAll(':', '')}`
  return (
    <figure
      className={`cartinha cartinha--${categoria}`}
      style={{ ['--recorte' as string]: `url(#${recorte})` }}
      aria-label={`Cartinha ${ROTULOS_DA_CATEGORIA[categoria]} de ${apelido}`}
    >
      <svg className="cartinha__contorno" aria-hidden="true">
        <clipPath id={recorte} clipPathUnits="objectBoundingBox">
          <path d={CONTORNO} />
        </clipPath>
      </svg>
      {categoria === 'melhor' && <span className="cartinha__raios" aria-hidden="true" />}
      <div className="cartinha__moldura">
        <div className="cartinha__miolo">
          <div className="cartinha__topo">
            <strong className="cartinha__geral">{notaGeral(atributos, posicao)}</strong>
            {posicao && <span className="cartinha__posicao">{posicao}</span>}
            <Escudo className="cartinha__escudo" />
          </div>
          <div className="cartinha__foto">{foto ? <img src={foto} alt="" /> : <Silhueta />}</div>
          <figcaption className="cartinha__nomes">
            <span className="cartinha__apelido">{apelido}</span>
            {nome && <span className="cartinha__nome">{nomeCurto(nome)}</span>}
          </figcaption>
          <dl className="cartinha__atributos">
            {pontosDos(atributos).map(({ chave, sigla, pontos }) => (
              <div key={chave}>
                <dt>{sigla}</dt>
                <dd>{notaDoAtributo(pontos, chave, posicao)}</dd>
              </div>
            ))}
          </dl>
          <p className="cartinha__rodape">{rodape}</p>
        </div>
      </div>
    </figure>
  )
}

/** Sem foto: silhueta de jogador (cabeça e ombros). */
function Silhueta() {
  return (
    <svg className="cartinha__silhueta" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="36" r="20" />
      <path d="M10 100c2-26 19-40 40-40s38 14 40 40z" />
    </svg>
  )
}
