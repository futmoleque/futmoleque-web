import { MAXIMO, MINIMO } from './sumula.ts'

type Props = {
  /** Rótulo curto em cima ("Gols"). */
  titulo: string
  /** Nome acessível do grupo e do valor ("Gols de Ana"); os botões viram "Gols de Ana: mais 1". */
  rotulo: string
  valor: number
  aoMudar: (passo: number) => void
}

/** Contador de uma estatística, de 0 a 30: rótulo em cima; − valor + embaixo, botões de 44 px para tocar. */
export default function Contador({ titulo, rotulo, valor, aoMudar }: Props) {
  return (
    <div className="contador" role="group" aria-label={rotulo}>
      <span className="contador__rotulo">{titulo}</span>
      <button type="button" className="contador__botao" aria-label={`${rotulo}: menos 1`} disabled={valor <= MINIMO} onClick={() => aoMudar(-1)}>
        −
      </button>
      <output className="contador__valor" aria-label={rotulo}>
        {valor}
      </output>
      <button type="button" className="contador__botao contador__botao--mais" aria-label={`${rotulo}: mais 1`} disabled={valor >= MAXIMO} onClick={() => aoMudar(1)}>
        +
      </button>
    </div>
  )
}
