import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'

/** Uma ação do menu ⋮: roda na hora, leva a outra página (`para`) ou pede confirmação antes. */
export type AcaoDoMenu = {
  rotulo: string
  executar?: () => void
  para?: string
  confirmar?: { pergunta: string; botao: string }
}

type Props = { nome: string; acoes: AcaoDoMenu[]; aoEscolher: (acao: AcaoDoMenu) => void }

/** Menu ⋮ da linha do jogador: abre com clique, fecha com Esc, clique fora ou ao escolher; setas andam entre as opções. */
export default function MenuDaLinha({ nome, acoes, aoEscolher }: Props) {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  useFecharAoClicarFora(aberto, caixa, () => setAberto(false))

  useEffect(() => {
    if (aberto) caixa.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [aberto])

  function fechar() {
    setAberto(false)
    botao.current?.focus()
  }

  function escolher(acao: AcaoDoMenu) {
    setAberto(false)
    aoEscolher(acao)
  }

  function aoTeclar(evento: KeyboardEvent) {
    if (evento.key === 'Escape') return fechar()
    if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp') return
    evento.preventDefault()
    const itens = [...(caixa.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const atual = itens.indexOf(document.activeElement as HTMLElement)
    const passo = evento.key === 'ArrowDown' ? 1 : -1
    itens[(atual + passo + itens.length) % itens.length]?.focus()
  }

  return (
    <div className="menu-da-linha" ref={caixa} onKeyDown={aoTeclar}>
      <button
        ref={botao}
        type="button"
        className="menu-da-linha__botao"
        aria-label={`Mais ações para ${nome}`}
        aria-haspopup="menu"
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        <Icone nome="mais" />
      </button>
      {aberto && (
        <ul className="menu-da-linha__itens" role="menu" aria-label={`Ações para ${nome}`}>
          {acoes.map((acao) => (
            <li key={acao.rotulo} role="none">
              {acao.para ? (
                <Link role="menuitem" to={acao.para} className="menu-da-linha__item">
                  {acao.rotulo}
                </Link>
              ) : (
                <button role="menuitem" type="button" className={acao.confirmar ? 'menu-da-linha__item menu-da-linha__item--perigo' : 'menu-da-linha__item'} onClick={() => escolher(acao)}>
                  {acao.rotulo}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function useFecharAoClicarFora(aberto: boolean, caixa: RefObject<HTMLElement | null>, fechar: () => void) {
  useEffect(() => {
    if (!aberto) return
    const aoClicar = (evento: PointerEvent) => {
      if (!caixa.current?.contains(evento.target as Node)) fechar()
    }
    document.addEventListener('pointerdown', aoClicar)
    return () => document.removeEventListener('pointerdown', aoClicar)
  }, [aberto, caixa, fechar])
}
