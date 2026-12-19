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
 * Contorno da carta (no modelo enviado em 19/12/2026): topo em arco suave que desce em curva côncava até os
 * ombros arredondados, laterais retas e a base com cantos redondos que desce até a ponta, também arredondada.
 * Em unidades da caixa (0 a 1), para servir em qualquer tamanho.
 */
const CONTORNO =
  'M0.5,0 C0.66,0 0.77,0.01 0.84,0.034 C0.89,0.078 0.93,0.094 0.972,0.098 Q1,0.102 1,0.135 ' +
  'L1,0.8 C1,0.852 0.975,0.872 0.92,0.89 L0.585,0.982 Q0.5,1.006 0.415,0.982 L0.08,0.89 C0.025,0.872 0,0.852 0,0.8 ' +
  'L0,0.135 Q0,0.102 0.028,0.098 C0.07,0.094 0.11,0.078 0.16,0.034 C0.23,0.01 0.34,0 0.5,0 Z'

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
