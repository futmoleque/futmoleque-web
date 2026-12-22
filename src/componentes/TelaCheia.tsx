import type { ReactNode } from 'react'
import { useVoltar } from '../layout/historico.ts'
import Icone from './Icone.tsx'

type Props = {
  titulo: string
  /** Ação do X; sem ela, volta à tela anterior. */
  aoFechar?: () => void
  /** Canto direito do topo (compartilhar, por exemplo). */
  acao?: ReactNode
  /** Conteúdo da barra fixa de baixo: a ação principal. */
  barra?: ReactNode
  /** No PC: painel de cerca de 560 px ou, em listas e resultados, de 960 px. */
  larga?: boolean
  /** Palco azul com brilho dourado, para os momentos do pós-jogo (avaliar e resultados). */
  palco?: boolean
  className?: string
  children: ReactNode
}

/** Tela cheia: X, título no centro, conteúdo e a barra fixa embaixo. No PC, a mesma tela num painel no centro. */
export default function TelaCheia({ titulo, aoFechar, acao, barra, larga = false, palco = false, className = '', children }: Props) {
  const classes = ['tela-cheia', larga && 'tela-cheia--larga', palco && 'tela-cheia--palco', className].filter(Boolean).join(' ')
  return (
    <section className={classes} aria-labelledby="titulo-da-tela">
      <header className="tela-cheia__topo">
        <BotaoFechar aoFechar={aoFechar} />
        <h1 id="titulo-da-tela">{titulo}</h1>
        <div className="tela-cheia__acao">{acao}</div>
      </header>
      <div className="tela-cheia__conteudo">{children}</div>
      {barra && <BarraFixa>{barra}</BarraFixa>}
    </section>
  )
}

export function BotaoFechar({ aoFechar }: { aoFechar?: () => void }) {
  const voltar = useVoltar()
  return (
    <button type="button" className="botao-de-icone" aria-label="Fechar" onClick={aoFechar ?? voltar}>
      <Icone nome="fechar" />
    </button>
  )
}

/** Presa embaixo da tela, no fluxo da página: o fim do conteúdo sempre aparece acima dela. */
export function BarraFixa({ children }: { children: ReactNode }) {
  return <div className="barra-fixa">{children}</div>
}

/** Barra apagada: diz o que se espera ("Aguardando avaliações..."), sem ação. */
export const EstadoNaBarra = ({ children }: { children: ReactNode }) => (
  <p className="barra-fixa__estado" role="status">
    {children}
  </p>
)
