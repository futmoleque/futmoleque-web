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

type Props = { hero?: HeroProps; largura?: 'larga' | 'extralarga'; children: ReactNode }

/**
 * Telas de conta: hero à esquerda e cartão à direita no PC; no celular o hero vira faixa no topo.
 * Larga: cartão maior, para formulários longos (cadastro do jogador). Extralarga: o cartão toma quase toda a
 * largura e o hero encolhe, para ver bem as imagens (passo 3 do cadastro).
 */
export default function TelaDeConta({ hero = heroDaConta, largura, children }: Props) {
  return (
    <div className="conteudo pagina">
      <div className={largura ? `tela-conta tela-conta--${largura}` : 'tela-conta'}>
        <aside className="hero tela-conta__hero">
          <Hero {...hero} />
        </aside>
        <div className="tela-conta__cartao">{children}</div>
      </div>
    </div>
  )
}
