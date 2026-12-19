import { useRef, useState } from 'react'
import { isoParaTexto, mascararData, textoParaIso } from '../cadastro/dados.ts'

type Props = {
  id: string
  valor: string
  aoMudar: (iso: string) => void
  min?: string
  max?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

/**
 * Data que dá para digitar (máscara dd/mm/aaaa) ou escolher no calendário do navegador pelo botão ao lado.
 * O valor sai em "aaaa-mm-dd" (vazio enquanto a data estiver incompleta).
 */
export default function EntradaDeData({ id, valor, aoMudar, min, max, ...aria }: Props) {
  const [texto, setTexto] = useState(valor ? isoParaTexto(valor) : '')
  const calendario = useRef<HTMLInputElement>(null)
  const textoDoValor = valor ? isoParaTexto(valor) : ''
  // Valor trocado por fora (ex.: escolhido no calendário): o texto acompanha.
  const exibido = textoParaIso(texto) === (valor || null) ? texto : textoDoValor || texto

  function digitar(novo: string) {
    const mascarado = mascararData(novo)
    setTexto(mascarado)
    aoMudar(textoParaIso(mascarado) ?? '')
  }

  function abrirCalendario() {
    try {
      calendario.current?.showPicker()
    } catch {
      calendario.current?.focus()
    }
  }

  return (
    <div className="campo-data">
      <input id={id} value={exibido} onChange={(evento) => digitar(evento.target.value)} inputMode="numeric" placeholder="dd/mm/aaaa" autoComplete="off" {...aria} />
      <button type="button" className="campo-data__botao" aria-label="Abrir o calendário" onClick={abrirCalendario}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>
      <input
        ref={calendario}
        type="date"
        className="campo-data__calendario"
        tabIndex={-1}
        aria-hidden="true"
        min={min}
        max={max}
        value={valor}
        onChange={(evento) => {
          setTexto(evento.target.value ? isoParaTexto(evento.target.value) : '')
          aoMudar(evento.target.value)
        }}
      />
    </div>
  )
}
