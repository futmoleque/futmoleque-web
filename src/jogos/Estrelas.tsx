import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { MAXIMO_DE_ESTRELAS, MEIA_ESTRELA, textoDasEstrelas } from './avaliacao.ts'

type Props = {
  /** Nome acessível ("Nota para Bruno"). */
  rotulo: string
  /** 0 = ainda sem nota. */
  valor: number
  /** `decidida`: soltou o dedo ou o mouse (ou Enter). As setas do teclado passam por cada nota sem decidir. */
  aoEscolher: (estrelas: number, decidida: boolean) => void
}

/** A nota embaixo do dedo: cada estrela ocupa 1/5 da largura, e a metade esquerda dela vale meia. */
function notaEm({ currentTarget, clientX }: PointerEvent) {
  const { left, width } = currentTarget.getBoundingClientRect()
  const meias = Math.ceil(((clientX - left) / width) * MAXIMO_DE_ESTRELAS * 2)
  return Math.min(MAXIMO_DE_ESTRELAS, Math.max(MEIA_ESTRELA, meias / 2))
}

/**
 * Nota de meia a 5 estrelas, de meia em meia: tocar escolhe e arrastar enche as estrelas até soltar. Quem usa teclado ou
 * leitor de tela mexe no controle deslizante por baixo (setas de meia em meia, Home e End nas pontas, Enter decide).
 */
export default function Estrelas({ rotulo, valor, aoEscolher }: Props) {
  const [arrastando, setArrastando] = useState<number | null>(null)
  const naTela = arrastando ?? valor

  function aoPegar(evento: PointerEvent) {
    if (evento.button !== 0) return
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
    setArrastando(notaEm(evento))
  }

  function aoSoltar(evento: PointerEvent) {
    if (arrastando === null) return
    setArrastando(null)
    aoEscolher(notaEm(evento), true)
  }

  function aoTeclar(evento: KeyboardEvent) {
    if (valor && (evento.key === 'Enter' || evento.key === ' ')) aoEscolher(valor, true)
  }

  return (
    <div className="nota-em-estrelas">
      <div
        className="estrelas"
        onPointerDown={aoPegar}
        onPointerMove={(evento) => arrastando !== null && setArrastando(notaEm(evento))}
        onPointerUp={aoSoltar}
        onPointerCancel={() => setArrastando(null)}
      >
        <input
          type="range"
          className="estrelas__controle"
          aria-label={rotulo}
          aria-valuetext={textoDasEstrelas(valor)}
          min={0}
          max={MAXIMO_DE_ESTRELAS}
          step={MEIA_ESTRELA}
          value={valor}
          onChange={(evento) => aoEscolher(Math.max(MEIA_ESTRELA, Number(evento.target.value)), false)}
          onKeyDown={aoTeclar}
        />
        {Array.from({ length: MAXIMO_DE_ESTRELAS }, (_, indice) => (
          <Estrela key={indice} cheia={Math.min(1, Math.max(0, naTela - indice))} />
        ))}
      </div>
      <span className="nota-em-estrelas__valor" aria-hidden="true">
        {textoDasEstrelas(naTela)}
      </span>
    </div>
  )
}

const DESENHO = 'm12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z'

/** Uma estrela apagada com a acesa por cima, cortada em `cheia` (0, metade ou 1). */
function Estrela({ cheia }: { cheia: number }) {
  return (
    <span className="estrela" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={DESENHO} />
      </svg>
      {cheia > 0 && (
        <svg viewBox="0 0 24 24" className="estrela__acesa" style={{ clipPath: `inset(0 ${(1 - cheia) * 100}% 0 0)` }}>
          <path d={DESENHO} />
        </svg>
      )}
    </span>
  )
}
