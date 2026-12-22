import type { Resultado } from './api.ts'

type Props = { nomeDoJogo: string; resultado: Resultado }

/** Avaliações, participantes e quem não foi; embaixo, quem não avaliou (só conta quem tem conta). */
export default function NumerosDaPartida({ nomeDoJogo, resultado }: Props) {
  const { avaliacoes, avaliadores, participantes, naoForam, quemNaoAvaliou } = resultado
  return (
    <>
      <section className="numeros-da-partida" aria-labelledby="titulo-numeros">
        <h2 id="titulo-numeros">{nomeDoJogo}</h2>
        <dl className="numeros-da-partida__lista">
          <Numero rotulo="Avaliações" valor={avaliacoes} />
          <Numero rotulo="Participantes" valor={participantes} />
          <Numero rotulo="Não foram" valor={naoForam} />
        </dl>
      </section>
      <section className="quem-nao-avaliou" aria-labelledby="titulo-quem-nao-avaliou">
        <h2 id="titulo-quem-nao-avaliou">Quem não avaliou</h2>
        <p>
          {quemNaoAvaliou.length ? `${Number(avaliacoes)} de ${Number(avaliadores)} avaliaram.` : 'Todos avaliaram.'}
        </p>
        {quemNaoAvaliou.length > 0 && (
          <ul className="quem-nao-avaliou__nomes">
            {quemNaoAvaliou.map((nome, indice) => (
              <li key={`${nome}-${indice}`}>{nome}</li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

const Numero = ({ rotulo, valor }: { rotulo: string; valor: number | string }) => (
  <div>
    <dt>{rotulo}</dt>
    <dd>{Number(valor)}</dd>
  </div>
)
