import { ESTATISTICAS, type Valores } from './sumula.ts'

type Props = {
  /** Nome acessível ("Totais do jogo"). */
  rotulo: string
  /** Sem valores (carregando ou com erro), um traço no lugar de cada um. */
  valores?: Record<keyof Valores, number | string>
}

/** Os quatro totais (gols, assistências, defesas e desarmes) em boxes do mesmo tamanho. */
export default function TotaisDoJogo({ rotulo, valores }: Props) {
  return (
    <dl className="totais-do-jogo" aria-label={rotulo}>
      {ESTATISTICAS.map(({ chave, titulo, curto }) => (
        <div key={chave}>
          <dt>
            <abbr title={titulo}>{curto}</abbr>
          </dt>
          <dd>{valores ? Number(valores[chave]) : '–'}</dd>
        </div>
      ))}
    </dl>
  )
}
