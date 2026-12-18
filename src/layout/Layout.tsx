import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="layout">
      <header className="topo">
        <div className="conteudo topo__barra">
          <Link to="/" className="marca">
            FutMoleque
          </Link>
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
