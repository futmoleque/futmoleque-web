import type { Resultado } from './api.ts'
import { formatarNota } from './avaliacao.ts'
import { ESTATISTICAS, valoresDe } from './sumula.ts'

/** Minha nota e os meus quatro números na partida. */
export default function MeuResultado({ meu }: { meu: Resultado['meuResultado'] }) {
  return (
    <section className="meu-resultado" aria-labelledby="titulo-meu-resultado">
      <h2 id="titulo-meu-resultado">Meu resultado</h2>
      {meu ? (
        <dl className="meu-resultado__numeros">
          <div className="meu-resultado__nota">
            <dt>Nota</dt>
            <dd>{meu.nota === null ? '–' : formatarNota(meu.nota)}</dd>
          </div>
          {ESTATISTICAS.map(({ chave, titulo, curto }) => (
            <div key={chave}>
              <dt>
                <abbr title={titulo}>{curto}</abbr>
              </dt>
              <dd>{valoresDe(meu.estatisticas)[chave]}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>Você não jogou esta partida.</p>
      )}
    </section>
  )
}
