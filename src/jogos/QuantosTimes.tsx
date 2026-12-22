import { MAXIMO_DE_TIMES, maximoDeTimes, MINIMO_DE_TIMES } from './times.ts'

type Props = { quantidade: number; confirmados: number; aoMudar: (quantidade: number) => void }

const OPCOES = Array.from({ length: MAXIMO_DE_TIMES - MINIMO_DE_TIMES + 1 }, (_, i) => MINIMO_DE_TIMES + i)

/** De 2 a 6 times, nunca mais que os confirmados. */
export default function QuantosTimes({ quantidade, confirmados, aoMudar }: Props) {
  return (
    <fieldset className="quantos-times">
      <legend>
        Quantos times? <small>{confirmados} confirmados</small>
      </legend>
      <div className="quantos-times__opcoes">
        {OPCOES.map((opcao) => (
          <label key={opcao} className="opcao">
            <input type="radio" name="quantos-times" checked={quantidade === opcao} disabled={opcao > maximoDeTimes(confirmados)} onChange={() => aoMudar(opcao)} />
            <span>{opcao}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
