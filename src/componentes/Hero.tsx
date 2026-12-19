import type { ReactNode } from 'react'
import Escudo from './Escudo.tsx'

export type HeroProps = {
  pilula: string
  /** Título com UMA palavra-chave em <em>, que fica azul-claro. */
  titulo: ReactNode
  texto?: ReactNode
  metadados?: [rotulo: string, valor: string][]
  acoes?: ReactNode
}

/** Conteúdo do hero (pílula, título, texto, ações e metadados). O fundo listrado vem da classe .hero de quem o envolve. */
export default function Hero({ pilula, titulo, texto, metadados, acoes, nivel = 'p' }: HeroProps & { nivel?: 'h1' | 'p' }) {
  const Titulo = nivel

  return (
    <div className="hero__corpo">
      <Escudo className="hero__escudo" />
      <span className="pilula">{pilula}</span>
      <Titulo className="hero__titulo">{titulo}</Titulo>
      {texto && <p className="hero__texto">{texto}</p>}
      {acoes && <div className="hero__acoes">{acoes}</div>}
      {metadados && (
        <dl className="metadados">
          {metadados.map(([rotulo, valor]) => (
            <div key={rotulo}>
              <dt>{rotulo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
