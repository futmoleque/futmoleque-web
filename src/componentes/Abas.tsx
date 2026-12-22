import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'

export type Aba<T extends string> = { id: T; rotulo: string; contagem?: number }

type Props<T extends string> = {
  rotulo: string
  abas: Aba<T>[]
  ativa: T
  aoTrocar: (aba: T) => void
  /** Prefixo dos ids da aba e do painel (aria-controls / aria-labelledby). */
  prefixo: string
}

/** Ids da aba e do painel dela (aria-controls / aria-labelledby). */
const idsDaAba = (prefixo: string, aba: string) => ({ aba: `${prefixo}-aba-${aba}`, painel: `${prefixo}-painel-${aba}` })

/** Abas acessíveis: setas, Home e End trocam de aba; só a ativa entra no Tab. */
export default function Abas<T extends string>({ rotulo, abas, ativa, aoTrocar, prefixo }: Props<T>) {
  const botoes = useRef<(HTMLButtonElement | null)[]>([])
  const indiceDaAtiva = abas.findIndex((aba) => aba.id === ativa)

  // No celular as abas podem passar da largura e rolar de lado: a ativa fica sempre à vista.
  useEffect(() => {
    botoes.current[indiceDaAtiva]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [indiceDaAtiva])

  function irPara(indice: number) {
    const destino = (indice + abas.length) % abas.length
    aoTrocar(abas[destino].id)
    botoes.current[destino]?.focus()
  }

  function aoTeclar(evento: KeyboardEvent, indice: number) {
    const teclas: Record<string, number> = { ArrowRight: indice + 1, ArrowLeft: indice - 1, Home: 0, End: abas.length - 1 }
    if (!(evento.key in teclas)) return
    evento.preventDefault()
    irPara(teclas[evento.key])
  }

  return (
    <div className="abas-da-pagina" role="tablist" aria-label={rotulo}>
      {abas.map((aba, indice) => {
        const ids = idsDaAba(prefixo, aba.id)
        const selecionada = aba.id === ativa
        return (
          <button
            key={aba.id}
            ref={(botao) => {
              botoes.current[indice] = botao
            }}
            type="button"
            role="tab"
            id={ids.aba}
            aria-selected={selecionada}
            aria-controls={ids.painel}
            tabIndex={selecionada ? 0 : -1}
            className="abas-da-pagina__aba"
            onClick={() => aoTrocar(aba.id)}
            onKeyDown={(evento) => aoTeclar(evento, indice)}
          >
            {aba.rotulo}
            {aba.contagem !== undefined && <span className="abas-da-pagina__contagem">{aba.contagem}</span>}
          </button>
        )
      })}
    </div>
  )
}

type PropsDoPainel = { prefixo: string; aba: string; className?: string; children: ReactNode }

/** Conteúdo de uma aba (`role="tabpanel"`), ligado à aba pelos ids. */
export function PainelDaAba({ prefixo, aba, className, children }: PropsDoPainel) {
  const ids = idsDaAba(prefixo, aba)
  return (
    <div role="tabpanel" id={ids.painel} aria-labelledby={ids.aba} tabIndex={0} className={className}>
      {children}
    </div>
  )
}
