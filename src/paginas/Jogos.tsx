import { Link } from 'react-router'
import { useProximosJogos } from '../jogos/api.ts'
import BuscaDePeladas from '../jogos/BuscaDePeladas.tsx'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import ListaDeJogos from '../jogos/ListaDeJogos.tsx'
import SolicitacoesPendentes from '../jogos/SolicitacoesPendentes.tsx'

/** Todas as próximas peladas ("Ver todas" da home e "Jogos" da barra de baixo). */
export default function Jogos() {
  const proximos = useProximosJogos()
  return (
    <div className="conteudo pagina-de-jogos">
      <header className="pagina-de-jogos__cabeca">
        <div>
          <span className="eyebrow">Meus jogos</span>
          <h1>Próximas peladas</h1>
        </div>
        <div className="pagina-de-jogos__acoes">
          <Link to="/mensais/novo" className="botao botao--contorno botao--pequeno">
            + Novo mensal
          </Link>
          <Link to="/avulsos/novo" className="botao botao--dourado botao--pequeno">
            + Novo avulso
          </Link>
        </div>
      </header>
      <BuscaDePeladas />
      <SolicitacoesPendentes />
      <section className="cartao secao-da-home secao-da-home--proximas" aria-label="Próximas peladas">
        <EstadoDaLista
          consulta={proximos}
          vazia={proximos.data?.length === 0}
          marca="jogos"
          ajuda="Nenhuma pelada marcada. Crie um mensal ou um avulso, ou entre pelo link de convite que receber."
        >
          <ListaDeJogos jogos={proximos.data ?? []} />
        </EstadoDaLista>
      </section>
    </div>
  )
}
