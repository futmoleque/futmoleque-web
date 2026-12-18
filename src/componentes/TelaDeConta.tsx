import type { ReactNode } from 'react'
import Hero, { type HeroProps } from './Hero.tsx'

const heroDaConta: HeroProps = {
  pilula: 'Conta FutMoleque',
  titulo: (
    <>
      Bora pro <em>jogo</em>.
    </>
  ),
  texto: (
    <>
      Confirme presença, lance <b>gols e assistências</b> e vote no <b>melhor da partida</b>.
    </>
  ),
  metadados: [
    ['Grupo', 'por convite'],
    ['Votação', '24 h'],
    ['Custo', 'grátis'],
  ],
}

/** Telas de conta: hero à esquerda e cartão à direita no PC; no celular o hero vira faixa no topo. */
export default function TelaDeConta({ hero = heroDaConta, children }: { hero?: HeroProps; children: ReactNode }) {
  return (
    <div className="conteudo pagina">
      <div className="tela-conta">
        <aside className="hero tela-conta__hero">
          <Hero {...hero} />
        </aside>
        <div className="tela-conta__cartao">{children}</div>
      </div>
    </div>
  )
}
