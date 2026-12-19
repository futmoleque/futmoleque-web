import { NavLink } from 'react-router'
import { itensDoMenuLateral } from './itensDoMenuLateral.ts'

/** Coluna abaixo do escudo, com a mesma largura do canto do topo. */
export default function MenuLateral() {
  return (
    <nav className="lateral" aria-label="Menu principal">
      <ul className="lateral__lista">
        {itensDoMenuLateral.map((item) => (
          <li key={item.rota}>
            <NavLink to={item.rota} className="lateral__link">
              {item.rotulo}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
