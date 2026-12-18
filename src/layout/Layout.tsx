import { Link, NavLink, Outlet } from 'react-router'
import { usePerfil } from '../sessao/sessao.ts'
import escudo from './escudo.png'

export default function Layout() {
  return (
    <div className="layout">
      <header className="topo">
        <div className="conteudo topo__barra">
          <Link to="/" className="marca">
            <img className="marca__escudo" src={escudo} alt="" width="46" height="64" />
            FutMoleque
          </Link>
          <Menu />
        </div>
      </header>
      <main className="principal">
        <Outlet />
      </main>
      <footer className="rodape">
        <div className="conteudo rodape__barra">
          <span>
            <strong>FutMoleque</strong> · peladas organizadas
          </span>
          <span>Projeto de estudo · 2026</span>
        </div>
      </footer>
    </div>
  )
}

function Menu() {
  const perfil = usePerfil().data

  if (perfil) {
    return (
      <nav className="menu">
        <NavLink to="/perfil" className="menu__link menu__perfil" aria-label="Meu perfil">
          <span className="avatar" aria-hidden="true">
            {perfil.nome.charAt(0).toUpperCase()}
          </span>
          <span className="menu__nome">{perfil.nome}</span>
        </NavLink>
      </nav>
    )
  }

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
