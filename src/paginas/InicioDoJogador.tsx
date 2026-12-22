import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Perfil } from '../api/cliente.ts'
import Icone, { type NomeDoIcone } from '../componentes/Icone.tsx'
import { useAgora } from '../componentes/useAgora.ts'
import { useAvulsosAnteriores, useMensais, useProximosJogos, type JogoResumo, type MensalResumo } from '../jogos/api.ts'
import BuscaDePeladas from '../jogos/BuscaDePeladas.tsx'
import { jogoDaVez, porUrgencia } from '../jogos/falaDoCartao.ts'
import CartaoDoJogo, { CartaoDaPelada } from '../jogos/CartaoDoJogo.tsx'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import { resumoDosHorarios } from '../jogos/horarios.ts'
import PainelDoJogador from '../jogos/PainelDoJogador.tsx'
import SolicitacoesPendentes from '../jogos/SolicitacoesPendentes.tsx'
import AbasDosJogos from '../layout/AbasDosJogos.tsx'

/** Quantos avulsos já jogados entram na home, depois dos próximos. */
const ULTIMOS_AVULSOS = 5

type Consulta = { isPending: boolean; isError: boolean; refetch: () => unknown }

/**
 * Home de quem está logado: o painel do jogador (no PC, à esquerda), as abas, a busca com as solicitações pendentes
 * e os cartões dos Mensais e dos Avulsos (os próximos e os últimos jogados), cada um com o botão da ação da vez.
 */
export default function InicioDoJogador({ perfil }: { perfil: Perfil }) {
  const mensais = useMensais()
  const proximos = useProximosJogos()
  const jaJogados = useAvulsosAnteriores().data?.jogos ?? []
  const agora = useAgora()
  const jogos = porUrgencia(proximos.data ?? [], agora)
  const meusMensais = mensais.data ?? []
  const comJogo = meusMensais.map((mensal) => ({ mensal, jogo: jogoDaVez(mensal, jogos, agora) }))
  const naOrdem = porUrgencia(comJogo.flatMap(({ jogo }) => jogo ?? []), agora)
  const lugar = (jogo?: JogoResumo) => (jogo ? naOrdem.indexOf(jogo) : naOrdem.length)
  const souMensalista = (jogo: JogoResumo) => meusMensais.some((mensal) => mensal.id === jogo.mensalId)
  // Convidado num jogo de mensal que não é meu: aparece como avulso.
  const proximosAvulsos = jogos.filter((jogo) => jogo.tipo === 'avulso' || !souMensalista(jogo))
  // O que acabou de terminar ainda vem entre os próximos: não repete.
  const ultimosAvulsos = jaJogados.map(({ jogo }) => jogo).filter(({ id }) => !jogos.some((jogo) => jogo.id === id)).slice(0, ULTIMOS_AVULSOS)
  const avulsos = [...proximosAvulsos, ...ultimosAvulsos]

  return (
    <section className="home">
      <h1 className="visualmente-oculto">Meus jogos</h1>
      <div className="conteudo home__grade">
        <PainelDoJogador perfil={perfil} />
        <AbasDosJogos className="abas--home" />
        <div className="home__jogos">
          <div className="home__busca">
            <BuscaDePeladas />
            <SolicitacoesPendentes />
          </div>
          <Secao
            titulo="Mensais"
            novo={{ para: '/mensais/novo', rotulo: 'Novo mensal' }}
            consulta={mensais}
            vazia={!meusMensais.length}
            marca="bola"
            ajuda="A pelada fixa da semana: crie a sua no botão acima e o FutMoleque marca os jogos e chama os mensalistas."
          >
            {comJogo
              .sort((a, b) => lugar(a.jogo) - lugar(b.jogo))
              .map(({ mensal, jogo }) => (
                <CartaoDoMensal key={mensal.id} mensal={mensal} jogo={jogo} />
              ))}
          </Secao>
          <Secao
            titulo="Avulsos"
            novo={{ para: '/avulsos/novo', rotulo: 'Novo avulso' }}
            // Sem os mensais não dá para saber de quais eu participo.
            consulta={mensais.isPending ? mensais : proximos}
            vazia={!avulsos.length}
            marca="campo"
            ajuda="Um jogo numa data só: crie o seu no botão acima ou ache uma pelada pela busca."
            verTodos
          >
            {avulsos.map((jogo) => (
              <CartaoDoJogo key={jogo.id} jogo={jogo} etiqueta={etiquetaDoAvulso(jogo)} />
            ))}
          </Secao>
        </div>
      </div>
    </section>
  )
}

const etiquetaDoAvulso = ({ tipo, nomeDoMensal }: JogoResumo) => (tipo === 'mensal' ? 'Grupo mensal' : nomeDoMensal ? `Extra · ${nomeDoMensal}` : 'Avulso')

type PropsDaSecao = {
  titulo: string
  novo: { para: string; rotulo: string }
  consulta: Consulta
  vazia: boolean
  marca: NomeDoIcone
  ajuda: string
  /** Embaixo, o caminho para todos os jogos, com os anteriores. */
  verTodos?: boolean
  children: ReactNode
}

/** Título com o botão de criar e a fila de cartões: de lado no celular, em grade no PC. */
function Secao({ titulo, novo, consulta, vazia, marca, ajuda, verTodos = false, children }: PropsDaSecao) {
  const idDoTitulo = `titulo-${titulo.toLowerCase()}`
  return (
    <section className="secao-de-cartoes" aria-labelledby={idDoTitulo}>
      <header className="secao-de-cartoes__cabeca">
        <h2 id={idDoTitulo}>{titulo}</h2>
        <Link to={novo.para} className="secao-de-cartoes__novo">
          {novo.rotulo}
          <Icone nome="novo" />
        </Link>
      </header>
      <EstadoDaLista consulta={consulta} vazia={vazia} marca={marca} ajuda={ajuda} compacta>
        <div className="fila-de-cartoes">{children}</div>
      </EstadoDaLista>
      {verTodos && (
        <Link to="/jogos" className="link-da-tela">
          Ver todos os jogos
          <Icone nome="avancar" />
        </Link>
      )}
    </section>
  )
}

function CartaoDoMensal({ mensal, jogo }: { mensal: MensalResumo; jogo?: JogoResumo }) {
  const pagina = `/mensais/${mensal.id}`
  if (jogo) return <CartaoDoJogo jogo={jogo} nome={mensal.nome} etiqueta="Grupo mensal" para={pagina} />
  return (
    <CartaoDaPelada nome={mensal.nome} etiqueta="Grupo mensal" quando={resumoDosHorarios(mensal.horarios)} para={pagina}>
      <p className="cartao-do-jogo__frase">Sem jogo agendado</p>
      <Link to={pagina} className="cartao-do-jogo__botao">
        Ver mensal
      </Link>
    </CartaoDaPelada>
  )
}
