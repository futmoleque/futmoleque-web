import { Link, NavLink, Outlet } from 'react-router'
import { usePerfil } from '../sessao/sessao.ts'

export default function Layout() {
  return (
    <div className="layout">
      <header className="topo">
        <div className="conteudo topo__barra">
          <Link to="/" className="marca">
            FutMoleque
          </Link>
          <Menu />
        </div>
      </header>
      <main className="conteudo principal">
        <Outlet />
      </main>
      <footer className="rodape">
        <div className="conteudo">FutMoleque · peladas organizadas</div>
      </footer>
    </div>
  )
}

function Menu() {
  const perfil = usePerfil().data

  return (
    <nav className="menu">
      {perfil ? (
        <NavLink to="/perfil">{perfil.nome}</NavLink>
      ) : (
        <>
          <NavLink to="/entrar">Entrar</NavLink>
          <NavLink to="/cadastro">Criar conta</NavLink>
        </>
      )}
    </nav>
  )
}
