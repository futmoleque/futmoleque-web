import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { nomeDeExibicao, type Perfil } from '../api/cliente.ts'
import Icone from '../componentes/Icone.tsx'
import { useSair } from '../sessao/sessao.ts'

/** Nome no canto do topo; ao clicar abre Meu perfil e Sair. Fecha com Esc, clique fora ou ao escolher. */
export default function MenuDoUsuario({ perfil }: { perfil: Perfil }) {
  const [aberto, setAberto] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const sair = useSair()
  const navegar = useNavigate()

  useEffect(() => {
    if (!aberto) return
    const fecharSeFora = (evento: PointerEvent) => {
      if (!caixa.current?.contains(evento.target as Node)) setAberto(false)
    }
    const fecharNoEsc = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setAberto(false)
    }
    document.addEventListener('pointerdown', fecharSeFora)
    document.addEventListener('keydown', fecharNoEsc)
    return () => {
      document.removeEventListener('pointerdown', fecharSeFora)
      document.removeEventListener('keydown', fecharNoEsc)
    }
  }, [aberto])

  function sairDaConta() {
    setAberto(false)
    sair()
    navegar('/entrar', { replace: true })
  }

  return (
    <div className="usuario" ref={caixa}>
      <button
        type="button"
        className="usuario__botao"
        aria-label={nomeDeExibicao(perfil)}
        aria-expanded={aberto}
        aria-controls="menu-do-usuario"
        onClick={() => setAberto(!aberto)}
      >
        <span className="usuario__nome">{nomeDeExibicao(perfil)}</span>
        <span className="usuario__selo" title="Conta confirmada">
          <Icone nome="confirmado" />
        </span>
        <span className="avatar" aria-hidden="true">
          {nomeDeExibicao(perfil).charAt(0).toUpperCase()}
        </span>
        <span className="usuario__seta" aria-hidden="true" />
      </button>
      {aberto && (
        <div id="menu-do-usuario" className="usuario__menu">
          <div className="usuario__cabecalho">
            <strong>{nomeDeExibicao(perfil)}</strong>
          </div>
          <ul className="usuario__itens">
            <li>
              <Link to="/perfil" className="usuario__item" onClick={() => setAberto(false)}>
                Meu perfil
              </Link>
            </li>
            <li>
              <button type="button" className="usuario__item usuario__item--sair" onClick={sairDaConta}>
                Sair
              </button>
            </li>
          </ul>
        </div>
      )}
    </div>
  )
}
