import { NavLink, useLocation } from 'react-router'

/** Meus jogos fica ativa no início e nas telas de mensais, avulsos, jogos e convites. */
const DOS_JOGOS = /^\/(mensais|avulsos|jogos|convite)(\/|$)/

/** Abas da área logada: Meus jogos (o início) e, desativadas, Explorar e Arena (em breve). No PC ficam no topo; no celular, na home. */
export default function AbasDosJogos({ className = '' }: { className?: string }) {
  const ativa = DOS_JOGOS.test(useLocation().pathname)
  return (
    <nav className={`abas ${className}`} aria-label="Seções">
      <NavLink to="/" end className={({ isActive }) => (isActive || ativa ? 'abas__aba active' : 'abas__aba')}>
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
