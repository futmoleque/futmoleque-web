import CartaDaPartida, { type TomDaCarta } from './CartaDaPartida.tsx'
import type { LinhaDoRanking } from './resultado.ts'

const METAIS: TomDaCarta[] = ['ouro', 'prata', 'bronze']

/** Três cartas, com a de ouro no meio e à frente. Lugar sem ninguém fica apagado; sem `lugares`, as três são segredo. */
export default function PodioDeCartas({ lugares }: { lugares?: LinhaDoRanking[] }) {
  return (
    <ol className="podio-de-cartas" aria-label="Pódio">
      {METAIS.map((tom, indice) => {
        const quem = lugares?.[indice]
        const vago = Boolean(lugares) && !quem
        return (
          <li key={tom} className={vago ? 'podio-de-cartas__lugar podio-de-cartas__lugar--vago' : 'podio-de-cartas__lugar'} aria-hidden={vago}>
            {quem ? (
              <CartaDaPartida nome={quem.nome} posicao={quem.posicaoEmCampo} tom={tom} jogador={{ usuarioId: quem.usuarioId, foto: quem.fotoAtualizadaEm }} />
            ) : (
              <CartaDaPartida nome={`${indice + 1}º lugar`} tom={tom} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
