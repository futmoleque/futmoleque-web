import Icone from '../componentes/Icone.tsx'
import { PREMIOS, type Premio } from './especiais.ts'
import MolduraDaCarta, { type NumeroDaCarta } from './MolduraDaCarta.tsx'
import Relampagos from './Relampagos.tsx'

export type CartaDePremioProps = {
  premio: Premio
  nome: string
  posicao?: string | null
  foto?: string | null
  /** A nota que deu o prêmio, já escrita ("9,0"). Com o geral, pode faltar. */
  nota: string | null
  /** A nota geral do jogador: vai no alto, e a do prêmio passa para o outro lado, com o nome. */
  geral?: number
  /** Os números da partida, do mês ou do ano. */
  numeros: NumeroDaCarta[]
  /** Padrão: o nome do prêmio. */
  rodape?: string
}

const RODAPES: Partial<Record<Premio, string>> = { mes: 'Melhores do mês', ano: 'Melhores do ano', bucha: 'O pior da partida' }

/** Carta de quem levou o prêmio, com a nota (ou o que deu o lugar) no lugar da geral e os números do período no lugar dos atributos. */
export default function CartaDePremio({ premio, nome, posicao, foto, nota, geral, numeros, rodape = RODAPES[premio] ?? 'Melhor da partida' }: CartaDePremioProps) {
  const bucha = premio === 'bucha'
  return (
    <MolduraDaCarta
      tipo={premio.startsWith('inform') ? `inform cartinha--${premio}` : premio}
      rotulo={`${PREMIOS[premio]}: ${nome}`}
      destaque={geral ?? nota ?? ''}
      posicao={bucha ? 'BUCHA' : posicao}
      nome={nome}
      foto={foto}
      numeros={numeros}
      rodape={rodape}
      marcas={bucha && <Rachaduras />}
      enfeites={
        <>
          {(premio === 'mes' || premio === 'ano') && <Relampagos />}
          {geral !== undefined && nota && (
            <p className="cartinha__nota">
              <b>{nota}</b> Nota
            </p>
          )}
          {bucha ? <Remendos /> : <Icone nome="coroa" className="cartinha__coroa" />}
        </>
      }
    />
  )
}

/** Trincas no metal enferrujado da Bola Bucha. */
const Rachaduras = () => (
  <svg className="cartinha__rachaduras" viewBox="0 0 100 143" preserveAspectRatio="none" aria-hidden="true">
    <path d="M36 0 41 14 33 22 39 33 31 41M41 14 51 20M33 22 24 24M100 34 88 41 91 52 79 60 82 70M88 41 80 36M91 52 100 57M0 78 11 83 9 94 20 101M11 83 18 77" />
  </svg>
)

/** Fitas adesivas e fumaça em volta da Bola Bucha. */
const Remendos = () => (
  <span className="cartinha__remendos" aria-hidden="true">
    <i />
    <i />
    <i />
  </span>
)
