import CartaDoRanking from './CartaDoRanking.tsx'
import type { Rankings } from './resultado.ts'

const QUANTOS = 12

/** Os melhores do mês ou do ano: os 12 primeiros em nota, cada um com a carta do prêmio. No celular, passa de lado. */
export default function TopDoze({ premio, rankings }: { premio: 'mes' | 'ano'; rankings: Rankings }) {
  return (
    <section className="top-doze" aria-labelledby="titulo-top-doze">
      <h2 id="titulo-top-doze">Top 12 do {premio === 'mes' ? 'mês' : 'ano'}</h2>
      <ol className="top-doze__cartas" aria-labelledby="titulo-top-doze" tabIndex={0}>
        {rankings.nota.slice(0, QUANTOS).map((quem, indice) => (
          <li key={quem.usuarioId}>
            <CartaDoRanking premio={premio} quem={quem} rankings={rankings} />
            <b className="medalha medalha--ouro">{indice + 1}º</b>
          </li>
        ))}
      </ol>
    </section>
  )
}
