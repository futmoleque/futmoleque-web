import CartaDePremio from '../cartinha/CartaDePremio.tsx'
import { informDe } from '../cartinha/especiais.ts'
import CartaDoRanking from './CartaDoRanking.tsx'
import type { ChaveDoRanking, Rankings } from './resultado.ts'

const METAIS = ['ouro', 'prata', 'bronze'] as const

type Props = {
  /** A lista de onde saem os três; sem ela, as cartas são segredo. */
  de?: { rankings: Rankings; chave: ChaveDoRanking }
}

/** Os três primeiros, sempre em carta inform, com o 1º no meio e à frente. Lugar sem ninguém fica apagado. */
export default function PodioDeCartas({ de }: Props) {
  return (
    <ol className="podio-de-cartas" aria-label="Pódio">
      {METAIS.map((metal, indice) => {
        const lugar = `${indice + 1}º lugar`
        const quem = de?.rankings[de.chave][indice]
        const vago = Boolean(de) && !quem
        return (
          <li key={metal} className={vago ? 'podio-de-cartas__lugar podio-de-cartas__lugar--vago' : 'podio-de-cartas__lugar'} aria-hidden={vago}>
            {de && quem ? (
              <>
                <CartaDoRanking premio={informDe(quem.cartaBase)} quem={quem} {...de} rodape={lugar} />
                <b className={`medalha medalha--${metal}`}>{indice + 1}º</b>
              </>
            ) : (
              <CartaDePremio premio={`inform-${metal}`} nome={lugar} nota={vago ? '–' : '?'} numeros={[]} rodape="FutMoleque" />
            )}
          </li>
        )
      })}
    </ol>
  )
}
