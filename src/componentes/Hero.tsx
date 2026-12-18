import type { ReactNode } from 'react'

export type HeroProps = {
  pilula: string
  /** Título com UMA palavra-chave em <em>, que fica azul-claro. */
  titulo: ReactNode
  texto?: ReactNode
  metadados?: [rotulo: string, valor: string][]
  acoes?: ReactNode
}

/** Hero escuro com listras azuis. O principal ocupa a largura toda e leva o h1 da página. */
export default function Hero({ pilula, titulo, texto, metadados, acoes, principal = false, className = '' }: HeroProps & { principal?: boolean; className?: string }) {
  const Bloco = principal ? 'section' : 'aside'
  const Titulo = principal ? 'h1' : 'p'

  return (
    <Bloco className={`hero ${className}`}>
      <div className={principal ? 'conteudo hero__corpo' : 'hero__corpo'}>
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
    </Bloco>
  )
}
