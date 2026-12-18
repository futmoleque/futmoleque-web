import { Link, NavLink, Outlet } from 'react-router'
import { usePerfil } from '../sessao/sessao.ts'
import Escudo from '../componentes/Escudo.tsx'
import MenuDoUsuario from './MenuDoUsuario.tsx'
import { itensDoMenuLateral } from './itensDoMenuLateral.ts'
import MenuLateral from './MenuLateral.tsx'

/**
 * Topo de ponta a ponta: escudo e marca no canto esquerdo (levam ao início) e, no direito,
 * o menu do usuário (logado) ou Entrar e Criar conta. Abaixo do escudo fica o menu lateral
 * da área logada, que só aparece quando tiver itens.
 */
export default function Layout() {
  const perfil = usePerfil().data
  const comLateral = Boolean(perfil) && itensDoMenuLateral.length > 0

  return (
    <div className="layout">
      <header className="topo">
        <div className="topo__barra">
          <Link to="/" className="marca">
            <Escudo className="marca__escudo" />
            FutMoleque
          </Link>
          {perfil ? <MenuDoUsuario perfil={perfil} /> : <MenuPublico />}
        </div>
      </header>
      <div className="corpo">
        {comLateral && <MenuLateral />}
        <main className="principal">
          <Outlet />
        </main>
      </div>
      <footer className="rodape">
        <div className="rodape__barra">
          <span>
            <strong>FutMoleque</strong> · peladas organizadas
          </span>
          <span>Projeto de estudo · 2026</span>
        </div>
      </footer>
    </div>
  )
}

function MenuPublico() {
  return (
    <nav className="menu">
      <NavLink to="/entrar" className="menu__link">
        Entrar
      </NavLink>
      <Link to="/cadastro" className="botao botao--pequeno">
        Criar conta
      </Link>
    </nav>
  )
}
