import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import Icone from '../componentes/Icone.tsx'
import { useAgora } from '../componentes/useAgora.ts'
import { useProximosJogos, type JogoResumo, type Mensal } from '../jogos/api.ts'
import CabecaComCapa from '../jogos/CabecaComCapa.tsx'
import { jogoDaVez } from '../jogos/falaDoCartao.ts'
import CartaoDoJogo from '../jogos/CartaoDoJogo.tsx'
import ComMensal from '../jogos/ComMensal.tsx'
import { BotaoCompartilhar } from '../jogos/Compartilhar.tsx'
import { fichaDoMensal } from '../jogos/detalhes.ts'
import { divulgacaoDoProximoJogo, linkDoJogo } from '../jogos/divulgacao.ts'
import { dataEHora } from '../jogos/formato.ts'
import MenuDaLinha from '../jogos/MenuDaLinha.tsx'
import MinhaPresenca from '../jogos/MinhaPresenca.tsx'
import type { Momento } from '../jogos/momento.ts'
import ResumoDoRanking from '../jogos/ResumoDoRanking.tsx'
import SolicitacoesPendentes from '../jogos/SolicitacoesPendentes.tsx'
import { SeusNumerosNoMensal } from '../jogos/SuaCarta.tsx'
import { useMomentoDoJogo } from '../jogos/useMomentoDoJogo.ts'
import { usePerfilLogado } from '../sessao/sessao.ts'

/** /mensais/:id: a capa, o jogo da vez ao lado da minha cartinha, os meus números, o ranking do ano, os mensalistas e os últimos jogos. */
export default function PaginaDoMensal() {
  const { id = '' } = useParams()
  return <ComMensal id={id}>{(mensal) => <ConteudoDoMensal mensal={mensal} />}</ComMensal>
}

function ConteudoDoMensal({ mensal }: { mensal: Mensal }) {
  const admin = mensal.souAdministrador
  const proximos = useProximosJogos().data ?? []
  // Sem jogo marcado, a última partida.
  const daVez = jogoDaVez(mensal, proximos, useAgora()) ?? mensal.ultimosJogos.at(0)
  const ultimos = mensal.ultimosJogos.filter((jogo) => jogo.id !== daVez?.id)
  const quantos = Number(mensal.mensalistas)

  return (
    <article className="pagina-do-mensal">
      <CabecaComCapa
        nome={mensal.nome}
        className="capa--do-mensal"
        acoes={admin && <AcoesDoAdmin mensal={mensal} />}
        etiqueta={<span className="capa__etiqueta">Grupo mensal</span>}
      >
        Organizador: {mensal.organizador}
      </CabecaComCapa>

      <div className="pagina-do-mensal__blocos">
        {daVez ? (
          <JogoDaVez jogo={daVez} mensal={mensal} />
        ) : (
          <section className="bloco jogo-da-vez" aria-label="Próximo jogo">
            <h2 className="titulo-do-bloco">Próximo jogo</h2>
            <JogoComCartinha mensalId={mensal.id}>
              <p className="jogo-da-vez__sem-jogo">Nenhum jogo agendado nas próximas semanas.</p>
            </JogoComCartinha>
          </section>
        )}

        <nav className="bloco linhas-do-mensal" aria-label="Seções do mensal">
          <ResumoDoRanking mensalId={mensal.id} />
          <Link to={`/mensais/${mensal.id}/mensalistas`} className="linha-grande">
            <Icone nome="pessoas" />
            <span>{quantos === 1 ? '1 mensalista' : `${quantos} mensalistas`}</span>
            <Icone nome="avancar" />
          </Link>
          {admin && (
            <Link to={`/avulsos/novo?mensal=${mensal.id}`} className="linha-grande">
              <Icone nome="jogos" />
              <span>Marcar jogo extra</span>
              <Icone nome="avancar" />
            </Link>
          )}
        </nav>

        {ultimos.length > 0 && <UltimosJogos jogos={ultimos} />}
        {admin && <SolicitacoesPendentes peladaId={mensal.id} />}

        <section className="bloco" aria-label="Sobre o mensal">
          <h2 className="titulo-do-bloco">Sobre o mensal</h2>
          <dl className="ficha-do-jogo">
            {fichaDoMensal(mensal).map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </article>
  )
}

function AcoesDoAdmin({ mensal }: { mensal: Mensal }) {
  const pagina = `/mensais/${mensal.id}`
  return (
    <>
      <Link to={`${pagina}/editar`} className="topo-do-jogo__acao" state={{ editando: true }}>
        Editar
      </Link>
      <MenuDaLinha
        nome={mensal.nome}
        acoes={[
          { rotulo: 'Convidar mensalistas', para: `${pagina}/convidar` },
          { rotulo: 'Admins do mensal', para: `${pagina}/mensalistas` },
          { rotulo: 'Marcar jogo extra', para: `/avulsos/novo?mensal=${mensal.id}` },
        ]}
      />
    </>
  )
}

const antesDoJogo = ({ tipo }: Momento) => tipo === 'convite' || tipo === 'antes'

function tituloDoJogo(momento: Momento) {
  if (antesDoJogo(momento)) return 'Próximo jogo'
  return momento.tipo === 'aoVivo' ? 'Jogo em andamento' : 'Última partida'
}

/** O jogo e a minha cartinha na mesma linha, do mesmo tamanho; embaixo, os meus números no mensal. */
function JogoComCartinha({ mensalId, children }: { mensalId: string; children: ReactNode }) {
  return (
    <>
      <div className="jogo-da-vez__cartoes">
        {children}
        <CartinhaDoJogador perfil={usePerfilLogado()} />
      </div>
      <SeusNumerosNoMensal mensalId={mensalId} />
    </>
  )
}

/** O cartão do jogo da vez; antes do início, com a minha presença e compartilhar. */
function JogoDaVez({ jogo, mensal }: { jogo: JogoResumo; mensal: Mensal }) {
  const momento = useMomentoDoJogo(jogo)
  const confirmados = Number(jogo.confirmados)
  return (
    <section className="bloco jogo-da-vez" aria-labelledby="titulo-do-jogo-da-vez">
      <h2 id="titulo-do-jogo-da-vez" className="titulo-do-bloco">
        {tituloDoJogo(momento)} <small>· {confirmados === 1 ? '1 confirmado' : `${confirmados} confirmados`}</small>
      </h2>
      <JogoComCartinha mensalId={mensal.id}>
        <CartaoDoJogo jogo={jogo} />
      </JogoComCartinha>
      {antesDoJogo(momento) && (
        <div className="jogo-da-vez__acoes">
          <MinhaPresenca jogo={jogo} />
          <BotaoCompartilhar divulgacao={divulgacaoDoProximoJogo(mensal, jogo)} link={linkDoJogo(jogo.id)} className="botao botao--grande botao--secundario">
            Compartilhar
          </BotaoCompartilhar>
        </div>
      )}
    </section>
  )
}

function UltimosJogos({ jogos }: { jogos: JogoResumo[] }) {
  return (
    <section className="bloco linhas-do-mensal" aria-labelledby="titulo-ultimos-jogos">
      <h2 id="titulo-ultimos-jogos" className="titulo-do-bloco">
        Últimos jogos
      </h2>
      {jogos.map((jogo) => (
        <Link key={jogo.id} to={jogo.avaliacao.fase === 'publicada' ? `/jogos/${jogo.id}/resultados` : `/jogos/${jogo.id}`} className="linha-grande">
          <span>
            {dataEHora(jogo.inicio)}
            <small>{jogo.avaliacao.fase === 'publicada' ? 'Ver resultados' : `${jogo.confirmados} confirmados`}</small>
          </span>
          <Icone nome="avancar" />
        </Link>
      ))}
    </section>
  )
}
