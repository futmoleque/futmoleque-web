import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router'
import Capa from '../componentes/Capa.tsx'
import Icone from '../componentes/Icone.tsx'
import { BotaoFechar } from '../componentes/TelaCheia.tsx'
import type { Jogo } from './api.ts'
import { BotaoCompartilhar } from './Compartilhar.tsx'
import { formatoDoJogo } from './detalhes.ts'
import { divulgacaoDoJogo, linkDoJogo } from './divulgacao.ts'
import MenuDoJogo from './MenuDoJogo.tsx'

/** Altura da barra do topo, que fica por cima da capa. */
const ALTURA_DA_BARRA = 56

/** Capa do jogo com o X, compartilhar e o menu dos admins. Ao rolar, a capa sai e a barra fica presa com o nome. */
export default function CabecaDoJogo({ jogo, comMenu }: { jogo: Jogo; comMenu: boolean }) {
  const titulo = useRef<HTMLHeadingElement>(null)
  const recolhida = useSaiuDaTela(titulo)

  return (
    <>
      <div className={recolhida ? 'topo-do-jogo topo-do-jogo--solida' : 'topo-do-jogo'}>
        <BotaoFechar />
        <span className="topo-do-jogo__nome" aria-hidden="true">
          {recolhida && jogo.dados.nome}
        </span>
        {jogo.situacao !== 'cancelado' && (
          <BotaoCompartilhar divulgacao={divulgacaoDoJogo(jogo)} link={linkDoJogo(jogo.id)} rotulo="Compartilhar pelada" className="botao-de-icone">
            <Icone nome="compartilhar" />
          </BotaoCompartilhar>
        )}
        {comMenu && <MenuDoJogo jogo={jogo} />}
      </div>
      <Capa className="capa--do-jogo">
        <div className="capa__texto">
          {jogo.mensalId ? (
            <Link to={`/mensais/${jogo.mensalId}`} className="capa__etiqueta">
              Grupo mensal
            </Link>
          ) : (
            <span className="capa__etiqueta">Avulso</span>
          )}
          <h1 ref={titulo}>{jogo.dados.nome}</h1>
          <p>{formatoDoJogo(jogo.dados)}</p>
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
