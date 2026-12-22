import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import Capa from '../componentes/Capa.tsx'
import { BotaoFechar } from '../componentes/TelaCheia.tsx'

/** Altura da barra do topo, que fica por cima da capa. */
const ALTURA_DA_BARRA = 56

type Props = {
  nome: string
  /** Canto direito da barra: compartilhar, editar, menu. */
  acoes: ReactNode
  /** Classe com a altura da capa. */
  className: string
  /** Acima do nome. */
  etiqueta: ReactNode
  /** Abaixo do nome. */
  children: ReactNode
}

/** Capa do jogo ou do mensal com o X e as ações. Ao rolar, a capa sai e a barra fica presa com o nome. */
export default function CabecaComCapa({ nome, acoes, className, etiqueta, children }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null)
  const recolhida = useSaiuDaTela(titulo)
  return (
    <>
      <div className={recolhida ? 'topo-do-jogo topo-do-jogo--solida' : 'topo-do-jogo'}>
        <BotaoFechar />
        <span className="topo-do-jogo__nome" aria-hidden="true">
          {recolhida && nome}
        </span>
        {acoes}
      </div>
      <Capa className={className}>
        <div className="capa__texto">
          {etiqueta}
          <h1 ref={titulo}>{nome}</h1>
          <p>{children}</p>
        </div>
      </Capa>
    </>
  )
}

/** Se o elemento já rolou para debaixo da barra do topo. */
function useSaiuDaTela(alvo: RefObject<HTMLElement | null>) {
  const [saiu, setSaiu] = useState(false)
  useEffect(() => {
    if (!alvo.current || !('IntersectionObserver' in window)) return
    const vigia = new IntersectionObserver(([entrada]) => setSaiu(!entrada.isIntersecting), {
      root: alvo.current.closest('.principal'),
      rootMargin: `-${ALTURA_DA_BARRA}px 0px 0px`,
    })
    vigia.observe(alvo.current)
    return () => vigia.disconnect()
  }, [alvo])
  return saiu
}
