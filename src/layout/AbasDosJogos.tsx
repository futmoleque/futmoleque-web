import { NavLink } from 'react-router'

/** Abas da área logada: Meus jogos (o início) e, desativadas, Explorar e Arena (em breve). No PC ficam no topo; no celular, na home. */
export default function AbasDosJogos({ className = '' }: { className?: string }) {
  return (
    <nav className={`abas ${className}`} aria-label="Seções">
      <NavLink to="/" end className="abas__aba">
        Meus jogos
      </NavLink>
      <span className="abas__aba abas__aba--em-breve" aria-disabled="true" aria-label="Explorar (em breve)">
        Explorar <small>em breve</small>
      </span>
      <span className="abas__aba abas__aba--em-breve" aria-disabled="true" aria-label="Arena (em breve)">
        Arena <small>em breve</small>
      </span>
    </nav>
  )
}
