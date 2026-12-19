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

type Props = { hero?: HeroProps; larga?: boolean; children: ReactNode }

/**
 * Telas de conta: hero à esquerda e cartão à direita no PC; no celular o hero vira faixa no topo.
 * Larga: cartão maior, para formulários longos (cadastro do jogador).
 */
export default function TelaDeConta({ hero = heroDaConta, larga = false, children }: Props) {
  return (
    <div className="conteudo pagina">
      <div className={larga ? 'tela-conta tela-conta--larga' : 'tela-conta'}>
        <aside className="hero tela-conta__hero">
          <Hero {...hero} />
        </aside>
        <div className="tela-conta__cartao">{children}</div>
      </div>
    </div>
  )
}
