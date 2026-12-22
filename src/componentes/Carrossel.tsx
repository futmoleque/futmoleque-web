import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import Icone from './Icone.tsx'

type Item = { id: string; rotulo: string; conteudo: ReactNode }

type Props = {
  rotulo: string
  itens: Item[]
  indice: number
  aoMudar: (indice: number) => void
}

/** Arrastar mais que isto (px) troca de item; menos, o item volta ao lugar. */
const ARRASTO_MINIMO = 48

/** A partir disto (px) o toque é um arrasto; antes, é um clique no que estiver dentro do item. */
const COMECO_DO_ARRASTO = 8

/** Um item por vez, com os vizinhos à espreita: passa ao arrastar, nas setas da tela e do teclado; os pontos mostram onde está. */
export default function Carrossel({ rotulo, itens, indice, aoMudar }: Props) {
  const inicioDoArrasto = useRef<number | null>(null)
  const [arrasto, setArrasto] = useState(0)
  const irPara = (destino: number) => {
    if (destino >= 0 && destino < itens.length && destino !== indice) aoMudar(destino)
  }

  function aoTeclar(evento: KeyboardEvent) {
    // As setas dentro das estrelas (ou de outro controle) já foram usadas por ele.
    if (evento.defaultPrevented || (evento.key !== 'ArrowRight' && evento.key !== 'ArrowLeft')) return
    evento.preventDefault()
    irPara(indice + (evento.key === 'ArrowRight' ? 1 : -1))
  }

  function aoPegar(evento: PointerEvent) {
    if (evento.button === 0) inicioDoArrasto.current = evento.clientX
  }

  function aoArrastar(evento: PointerEvent<HTMLDivElement>) {
    if (inicioDoArrasto.current === null) return
    const distancia = evento.clientX - inicioDoArrasto.current
    if (!arrasto && Math.abs(distancia) < COMECO_DO_ARRASTO) return
    evento.currentTarget.setPointerCapture?.(evento.pointerId)
    setArrasto(distancia)
  }

  function aoSoltar(evento: PointerEvent) {
    if (inicioDoArrasto.current === null) return
    const distancia = evento.clientX - inicioDoArrasto.current
    inicioDoArrasto.current = null
    setArrasto(0)
    if (Math.abs(distancia) >= ARRASTO_MINIMO) irPara(indice + (distancia < 0 ? 1 : -1))
  }

  function aoDesistir() {
    inicioDoArrasto.current = null
    setArrasto(0)
  }

  return (
    <div className="carrossel" role="group" aria-roledescription="carrossel" aria-label={rotulo} tabIndex={0} onKeyDown={aoTeclar}>
      <div className="carrossel__janela" onPointerDown={aoPegar} onPointerMove={aoArrastar} onPointerUp={aoSoltar} onPointerCancel={aoDesistir}>
        <div className={arrasto ? 'carrossel__trilho carrossel__trilho--arrastando' : 'carrossel__trilho'} style={{ ['--indice' as string]: indice, ['--arrasto' as string]: `${arrasto}px` }}>
          {itens.map((item, posicao) => (
            <div key={item.id} className="carrossel__item" role="group" aria-label={item.rotulo} aria-hidden={posicao !== indice} inert={posicao !== indice}>
              {item.conteudo}
            </div>
          ))}
        </div>
      </div>
      <div className="carrossel__controles">
        <button type="button" className="botao-de-icone carrossel__seta" aria-label="Anterior" disabled={indice === 0} onClick={() => irPara(indice - 1)}>
          <Icone nome="voltar" />
        </button>
        <span className="carrossel__pontos" aria-hidden="true">
          {itens.map((item, posicao) => (
            <span key={item.id} className={posicao === indice ? 'carrossel__ponto carrossel__ponto--atual' : 'carrossel__ponto'} />
          ))}
        </span>
        <button type="button" className="botao-de-icone carrossel__seta" aria-label="Próximo" disabled={indice === itens.length - 1} onClick={() => irPara(indice + 1)}>
          <Icone nome="avancar" />
        </button>
      </div>
      <span className="visualmente-oculto" aria-live="polite">
        {itens[indice]?.rotulo}, {indice + 1} de {itens.length}
      </span>
    </div>
  )
}
