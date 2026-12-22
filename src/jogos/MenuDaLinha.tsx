import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { useFecharAoClicarFora } from '../componentes/useFecharAoClicarFora.ts'

/** Uma ação do menu ⋮: roda na hora ou leva a outra página (`para`). */
export type AcaoDoMenu = { rotulo: string; executar?: () => void; para?: string }

type Props = { nome: string; acoes: AcaoDoMenu[] }

/** Menu ⋮ de um jogador ou do jogo: abre com clique, fecha com Esc, clique fora ou ao escolher; setas andam entre as opções. */
export default function MenuDaLinha({ nome, acoes }: Props) {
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
    acao.executar?.()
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
                <button role="menuitem" type="button" className="menu-da-linha__item" onClick={() => escolher(acao)}>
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
