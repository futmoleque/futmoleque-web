import { Link } from 'react-router'
import type { Perfil } from '../api/cliente.ts'
import { useMensais, useProximosJogos, type JogoResumo, type MensalResumo } from '../jogos/api.ts'
import BuscaDePeladas from '../jogos/BuscaDePeladas.tsx'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import { dataEHora } from '../jogos/formato.ts'
import { resumoDosHorarios } from '../jogos/horarios.ts'
import ListaDeJogos from '../jogos/ListaDeJogos.tsx'
import PainelDoJogador from '../jogos/PainelDoJogador.tsx'
import SolicitacoesPendentes from '../jogos/SolicitacoesPendentes.tsx'
import AbasDosJogos from '../layout/AbasDosJogos.tsx'

/**
 * Home de quem está logado (modelo de 19/12/2026). PC: o painel do jogador à esquerda e, à direita, a busca de
 * peladas (com as solicitações pendentes, para os admins), Mensais e Avulsos
 * lado a lado e as Próximas peladas na largura toda, sem rolar a página (só as listas rolam). Celular: a faixa do jogador,
 * as abas e as seções uma abaixo da outra. Com alguma pelada marcada, as Próximas peladas vêm primeiro.
 */
export default function InicioDoJogador({ perfil }: { perfil: Perfil }) {
  const mensais = useMensais()
  const proximos = useProximosJogos()
  const comPelada = (proximos.data?.length ?? 0) > 0
  // Com chave, a troca de ordem só move as seções (nada é montado de novo).
  const doGrupo = [<SecaoDosMensais key="mensais" consulta={mensais} />, <SecaoDosAvulsos key="avulsos" consulta={proximos} />]
  const daProximas = <SecaoDasProximas key="proximas" consulta={proximos} />

  return (
    <section className="home">
      <h1 className="visualmente-oculto">Meus jogos</h1>
      <div className="conteudo home__grade">
        <PainelDoJogador perfil={perfil} />
        <AbasDosJogos className="abas--home" />
        <div className={comPelada ? 'home__jogos home__jogos--peladas-primeiro' : 'home__jogos'}>
          <div className="home__busca">
            <BuscaDePeladas />
            <SolicitacoesPendentes />
          </div>
          {comPelada ? [daProximas, ...doGrupo] : [...doGrupo, daProximas]}
        </div>
      </div>
    </section>
  )
}

function SecaoDosMensais({ consulta }: { consulta: ReturnType<typeof useMensais> }) {
  return (
    <section className="cartao secao-da-home" aria-labelledby="titulo-mensais">
      <header className="secao-da-home__cabeca">
        <h2 id="titulo-mensais">Mensais</h2>
        <Link to="/mensais/novo" className="acao-dourada">
          + Novo mensal
        </Link>
      </header>
      <EstadoDaLista
        consulta={consulta}
        vazia={consulta.data?.length === 0}
        marca="bola"
        ajuda="A pelada fixa da semana: o FutMoleque marca os jogos e convida os mensalistas."
        selo="Nenhuma pelada mensal ativa"
        acao={{ para: '/mensais/novo', rotulo: 'Novo mensal' }}
      >
        <ul className="itens-da-secao">
          {consulta.data?.map((mensal) => <ItemDoMensal key={mensal.id} mensal={mensal} />)}
        </ul>
      </EstadoDaLista>
    </section>
  )
}

function SecaoDosAvulsos({ consulta }: { consulta: ReturnType<typeof useProximosJogos> }) {
  const avulsos = (consulta.data ?? []).filter((jogo) => jogo.tipo === 'avulso')
  return (
    <section className="cartao secao-da-home" aria-labelledby="titulo-avulsos">
      <header className="secao-da-home__cabeca">
        <h2 id="titulo-avulsos">Avulsos</h2>
        <Link to="/avulsos/novo" className="acao-dourada">
          + Novo avulso
        </Link>
      </header>
      <EstadoDaLista
        consulta={consulta}
        vazia={avulsos.length === 0}
        marca="campo"
        ajuda="Um jogo numa data só: marque e chame quem quiser pelo link de convite."
        selo="Nenhum avulso marcado"
        acao={{ para: '/avulsos/novo', rotulo: 'Novo avulso' }}
      >
        <ul className="itens-da-secao">
          {avulsos.map((jogo) => <ItemDoAvulso key={jogo.id} jogo={jogo} />)}
        </ul>
      </EstadoDaLista>
    </section>
  )
}

function SecaoDasProximas({ consulta }: { consulta: ReturnType<typeof useProximosJogos> }) {
  return (
    <section className="cartao secao-da-home secao-da-home--proximas" aria-labelledby="titulo-proximas">
      <header className="secao-da-home__cabeca">
        <h2 id="titulo-proximas">Próximas peladas</h2>
        <Link to="/jogos" className="acao-dourada">
          Ver todas →
        </Link>
      </header>
      <EstadoDaLista
        consulta={consulta}
        vazia={consulta.data?.length === 0}
        marca="jogos"
        ajuda="Nenhuma pelada marcada. Crie um mensal ou um avulso, ou entre pelo link de convite que receber."
        compacta
      >
        <ListaDeJogos jogos={consulta.data ?? []} />
      </EstadoDaLista>
    </section>
  )
}

function ItemDoMensal({ mensal }: { mensal: MensalResumo }) {
  return (
    <li>
      <Link to={`/mensais/${mensal.id}`} className="item-da-secao">
        <strong>{mensal.nome}</strong>
        <span>
          {resumoDosHorarios(mensal.horarios)} · {mensal.local}
        </span>
        <small>
          {mensal.proximoJogo ? `Próximo: ${dataEHora(mensal.proximoJogo.inicio)} · ${mensal.proximoJogo.confirmados} confirmados` : 'Sem jogo agendado'}
        </small>
      </Link>
    </li>
  )
}

function ItemDoAvulso({ jogo }: { jogo: JogoResumo }) {
  return (
    <li>
      <Link to={`/jogos/${jogo.id}`} className="item-da-secao">
        <strong>{jogo.nome}</strong>
        <span>
          {dataEHora(jogo.inicio)} · {jogo.local}
        </span>
        <small>
          {jogo.confirmados} de {jogo.vagas} confirmados{jogo.nomeDoMensal ? ` · ${jogo.nomeDoMensal}` : ''}
        </small>
      </Link>
    </li>
  )
}
