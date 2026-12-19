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
 * Cartinha do jogador em forma de escudo. O metal vem da categoria: bronze, prata ou ouro (pelas partidas)
 * e a azul do melhor da partida, com raios girando atrás. O tamanho vem da largura (--largura-da-cartinha).
 */
export default function Cartinha({ categoria, apelido, nome, posicao, atributos, foto, rodape }: CartinhaProps) {
  return (
    <figure className={`cartinha cartinha--${categoria}`} aria-label={`Cartinha ${ROTULOS_DA_CATEGORIA[categoria]} de ${apelido}`}>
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

/** Sem foto: silhueta de jogador. */
function Silhueta() {
  return (
    <svg className="cartinha__silhueta" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="34" r="18" />
      <path d="M14 100c2-24 17-36 36-36s34 12 36 36z" />
    </svg>
  )
}
