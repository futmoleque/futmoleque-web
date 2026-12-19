import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'

/** Busca, avisos e configurações, à direita do topo. Busca e avisos ainda não existem: ficam desativados ("em breve"). */
export default function AcoesDoTopo() {
  return (
    <div className="acoes-do-topo">
      <button type="button" className="icone-botao" aria-label="Buscar (em breve)" title="Em breve" disabled>
        <Icone nome="busca" />
      </button>
      <button type="button" className="icone-botao icone-botao--aviso" aria-label="Avisos (em breve)" title="Em breve" disabled>
        <Icone nome="sino" />
      </button>
      <Link to="/perfil" className="icone-botao acoes-do-topo__configuracoes" aria-label="Configurações do perfil" title="Configurações do perfil">
        <Icone nome="engrenagem" />
      </Link>
    </div>
  )
}
