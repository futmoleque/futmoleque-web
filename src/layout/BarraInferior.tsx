import { NavLink } from 'react-router'
import Icone, { type NomeDoIcone } from '../componentes/Icone.tsx'

const itens: { rota: string | null; rotulo: string; icone: NomeDoIcone }[] = [
  { rota: '/', rotulo: 'Início', icone: 'inicio' },
  { rota: null, rotulo: 'Explorar', icone: 'explorar' },
  { rota: '/jogos', rotulo: 'Jogos', icone: 'jogos' },
  { rota: '/cartinha', rotulo: 'Minha Cartinha', icone: 'cartinha' },
  { rota: '/perfil', rotulo: 'Perfil', icone: 'perfil' },
]

/** Barra de baixo no celular (some no PC). Explorar fica desativado ("em breve"). */
export default function BarraInferior() {
  return (
    <nav className="barra-inferior" aria-label="Navegação">
      {itens.map(({ rota, rotulo, icone }) =>
        rota ? (
          <NavLink key={rotulo} to={rota} end className="barra-inferior__item">
            <Icone nome={icone} />
            {rotulo}
          </NavLink>
        ) : (
          <span key={rotulo} className="barra-inferior__item barra-inferior__item--em-breve" aria-disabled="true" aria-label={`${rotulo} (em breve)`}>
            <Icone nome={icone} />
            {rotulo}
          </span>
        ),
      )}
    </nav>
  )
}
