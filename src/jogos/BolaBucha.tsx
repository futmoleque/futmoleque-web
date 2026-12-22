import Icone from '../componentes/Icone.tsx'
import type { Resultado } from './api.ts'
import CartaDoRanking from './CartaDoRanking.tsx'

/** Embaixo do ranking de notas da partida: a carta de resenha do último colocado. */
export default function BolaBucha({ resultado: { destaques, rankings } }: { resultado: Resultado }) {
  const quem = destaques.bolaBucha
  if (!quem) return null
  return (
    <section className="bola-bucha" aria-labelledby="titulo-bola-bucha">
      <header>
        <span className="bola-bucha__coroa" aria-hidden="true">
          <Icone nome="estrela" />
          <Icone nome="coroa" />
          <Icone nome="estrela" />
        </span>
        <h2 id="titulo-bola-bucha">Bola Bucha</h2>
        <p>O pior da partida</p>
      </header>
      <CartaDoRanking premio="bucha" quem={quem} rankings={rankings} />
    </section>
  )
}
