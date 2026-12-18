import type { ReactNode } from 'react'

type Props = { eyebrow: string; titulo: string; rodape?: ReactNode; children?: ReactNode }

/** Cartão branco com eyebrow e título pesado. */
export default function Cartao({ eyebrow, titulo, rodape, children }: Props) {
  return (
    <section className="cartao">
      <CabecaDoCartao eyebrow={eyebrow} titulo={titulo} />
      {children}
      {rodape && <div className="cartao__rodape">{rodape}</div>}
    </section>
  )
}

export function CabecaDoCartao({ eyebrow, titulo }: { eyebrow: string; titulo: string }) {
  return (
    <header className="cartao__cabeca">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{titulo}</h1>
    </header>
  )
}
