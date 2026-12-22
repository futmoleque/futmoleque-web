import { ESTATISTICAS, totaisDaSumula, type Valores } from './sumula.ts'

/** Faixa com o total do jogo em cada estatística (gols, assistências, defesas e desarmes). */
export default function TotaisDoJogo({ linhas }: { linhas: Valores[] }) {
  const totais = totaisDaSumula(linhas)
  return (
    <dl className="totais-do-jogo" aria-label="Totais do jogo">
      {ESTATISTICAS.map((estatistica) => (
        <div key={estatistica.chave}>
          <dt>
            <abbr title={estatistica.titulo}>{estatistica.curto}</abbr>
          </dt>
          <dd>{totais[estatistica.chave]}</dd>
        </div>
      ))}
    </dl>
  )
}
