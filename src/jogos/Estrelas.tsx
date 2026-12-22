import { useRef, type KeyboardEvent } from 'react'
import { ESTRELAS, MAXIMO_DE_ESTRELAS } from './avaliacao.ts'

type Props = {
  /** Nome acessível do grupo ("Nota para Bruno"). */
  rotulo: string
  /** 0 = ainda sem nota. */
  valor: number
  /** `peloTeclado`: veio das setas, que passam por cada nota; no toque (ou Enter), a escolha é aquela. */
  aoEscolher: (estrelas: number, peloTeclado: boolean) => void
}

const rotuloDa = (estrelas: number) => (estrelas === 1 ? '1 estrela' : `${estrelas} estrelas`)

/**
 * Nota de 1 a 5 estrelas como um grupo de opções (radiogroup): clique ou toque escolhe; no teclado, só a escolhida
 * (ou a primeira) entra no Tab, as setas sobem e descem, Home vai a 1 e End a 5. Estrelas de 44 px para tocar.
 */
export default function Estrelas({ rotulo, valor, aoEscolher }: Props) {
  const botoes = useRef<(HTMLButtonElement | null)[]>([])
  const focavel = valor || 1

  function aoTeclar(evento: KeyboardEvent) {
    const teclas: Record<string, number> = { ArrowRight: valor + 1, ArrowUp: valor + 1, ArrowLeft: valor - 1, ArrowDown: valor - 1, Home: 1, End: MAXIMO_DE_ESTRELAS }
    if (!(evento.key in teclas)) return
    evento.preventDefault()
    const nova = Math.min(MAXIMO_DE_ESTRELAS, Math.max(1, teclas[evento.key]))
    aoEscolher(nova, true)
    botoes.current[nova - 1]?.focus()
  }

  return (
    <div className="estrelas" role="radiogroup" aria-label={rotulo} onKeyDown={aoTeclar}>
      {ESTRELAS.map((estrelas) => (
        <button
          key={estrelas}
          ref={(botao) => {
            botoes.current[estrelas - 1] = botao
          }}
          type="button"
          role="radio"
          aria-checked={valor === estrelas}
          aria-label={rotuloDa(estrelas)}
          tabIndex={estrelas === focavel ? 0 : -1}
          className={estrelas <= valor ? 'estrela estrela--acesa' : 'estrela'}
          onClick={() => aoEscolher(estrelas, false)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z" />
          </svg>
        </button>
      ))}
    </div>
  )
}
