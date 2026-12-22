import { useState } from 'react'
import { Link } from 'react-router'
import { useJogosAnteriores, useProximosJogos } from '../jogos/api.ts'
import BuscaDePeladas from '../jogos/BuscaDePeladas.tsx'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import ListaDeAnteriores from '../jogos/ListaDeAnteriores.tsx'
import ListaDeJogos from '../jogos/ListaDeJogos.tsx'
import SolicitacoesPendentes from '../jogos/SolicitacoesPendentes.tsx'

/** Quantas próximas aparecem antes de abrir a lista, para os jogos anteriores ficarem à mão. */
const PROXIMAS_A_VISTA = 3

/** Todos os meus jogos ("Ver todos os jogos" da home e "Jogos" da barra de baixo): as próximas peladas e, embaixo, as que já terminaram. */
export default function Jogos() {
  return (
    <div className="conteudo pagina-de-jogos">
      <header className="pagina-de-jogos__cabeca">
        <h1>Meus jogos</h1>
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
      <Proximas />
      <Anteriores />
    </div>
  )
}

function Proximas() {
  const [abertas, setAbertas] = useState(false)
  const consulta = useProximosJogos()
  const jogos = consulta.data ?? []
  return (
    <section className="cartao secao-da-home secao-da-home--proximas" aria-labelledby="titulo-proximas">
      <h2 id="titulo-proximas">Próximas peladas</h2>
      <EstadoDaLista
        consulta={consulta}
        vazia={!jogos.length}
        marca="jogos"
        ajuda="Nenhuma pelada marcada. Crie um mensal ou um avulso, ou entre pelo link de convite que receber."
        compacta
      >
        <ListaDeJogos jogos={abertas ? jogos : jogos.slice(0, PROXIMAS_A_VISTA)} />
        {!abertas && jogos.length > PROXIMAS_A_VISTA && (
          <button type="button" className="botao botao--contorno" onClick={() => setAbertas(true)}>
            Ver as {jogos.length} próximas
          </button>
        )}
      </EstadoDaLista>
    </section>
  )
}

function Anteriores() {
  const consulta = useJogosAnteriores()
  const anteriores = consulta.data?.pages.flatMap(({ jogos }) => jogos) ?? []
  return (
    <section className="cartao secao-da-home secao-da-home--proximas" aria-labelledby="titulo-anteriores">
      <h2 id="titulo-anteriores">Jogos anteriores</h2>
      <EstadoDaLista consulta={consulta} vazia={!anteriores.length} marca="bola" ajuda="Os jogos que você jogar ficam aqui, com as estatísticas e o resultado da votação." compacta>
        <ListaDeAnteriores anteriores={anteriores} />
        {consulta.hasNextPage && (
          <button type="button" className="botao botao--contorno" disabled={consulta.isFetchingNextPage} onClick={() => void consulta.fetchNextPage()}>
            {consulta.isFetchingNextPage ? 'Carregando...' : 'Ver mais antigos'}
          </button>
        )}
      </EstadoDaLista>
    </section>
  )
}
