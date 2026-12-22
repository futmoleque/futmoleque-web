import { Link, useParams } from 'react-router'
import Escudo from '../componentes/Escudo.tsx'
import Icone from '../componentes/Icone.tsx'
import { useMensal, type JogoResumo, type Mensal } from '../jogos/api.ts'
import ChaveDaMinhaPresenca from '../jogos/ChaveDaMinhaPresenca.tsx'
import { BotaoCompartilhar } from '../jogos/Compartilhar.tsx'
import { emReais, formatoDoJogo } from '../jogos/detalhes.ts'
import { divulgacaoDoProximoJogo, linkDoJogo } from '../jogos/divulgacao.ts'
import { dataEHora, horario, rotuloDaDuracao } from '../jogos/formato.ts'
import { diasNoPlural, resumoDosHorarios } from '../jogos/horarios.ts'
import ListaDeJogos from '../jogos/ListaDeJogos.tsx'
import MensalistasDoMensal from '../jogos/MensalistasDoMensal.tsx'
import { RelogioCompacto } from '../jogos/RelogioDoJogo.tsx'
import SolicitacoesPendentes from '../jogos/SolicitacoesPendentes.tsx'
import { useRelogioDoJogo } from '../jogos/useRelogioDoJogo.ts'
import { ComMensal } from './PassosDoMensal.tsx'

/**
 * Página do mensal: nome, organizador e Editar (só admin); o próximo jogo em destaque com a presença,
 * os últimos jogos, os mensalistas com o link de convite, "+ Marcar jogo extra" (o avulso do mensal) e o bloco do ranking (4.4).
 */
export default function PaginaDoMensal() {
  const { id = '' } = useParams()
  const mensal = useMensal(id)
  return <ComMensal consulta={mensal}>{(dados) => <ConteudoDoMensal mensal={dados} />}</ComMensal>
}

function ConteudoDoMensal({ mensal }: { mensal: Mensal }) {
  const admin = mensal.souAdministrador
  // O próximo jogo em destaque; embaixo, as últimas partidas já terminadas (da mais recente para a mais antiga).
  const proximo = mensal.proximoJogo
  const ultimos = mensal.ultimosJogos

  return (
    <div className="conteudo pagina-do-mensal">
      <header className="pagina-do-mensal__cabeca">
        <Escudo className="pagina-do-mensal__escudo" />
        <div className="pagina-do-mensal__titulo">
          <span className="eyebrow">Mensal · {diasNoPlural(mensal.horarios)}</span>
          <h1>{mensal.nome}</h1>
          <p>
            Organizador: <b>{mensal.organizador}</b>
          </p>
        </div>
        <ul className="pagina-do-mensal__dados">
          <li>
            <Icone nome="relogio" className="icone icone--mini" /> {resumoDosHorarios(mensal.horarios)} · {rotuloDaDuracao(Number(mensal.duracaoMinutos))}
          </li>
          <li>
            <Icone nome="local" className="icone icone--mini" /> {mensal.local}
          </li>
          <li>{formatoDoJogo(mensal)}</li>
          <li>{mensal.vagas} vagas por jogo</li>
          {mensal.precoMensal != null && <li>Mensal {emReais(Number(mensal.precoMensal))}</li>}
          {mensal.precoAvulso != null && <li>Avulso {emReais(Number(mensal.precoAvulso))}</li>}
        </ul>
        {admin && (
          <Link to={`/mensais/${mensal.id}/editar`} className="botao botao--contorno botao--pequeno pagina-do-mensal__editar" state={{ editando: true }}>
            Editar
          </Link>
        )}
      </header>

      <div className="pagina-do-mensal__grade">
        <section className="cartao secao-da-home pagina-do-mensal__jogos" aria-labelledby="titulo-proximo-jogo">
          <header className="secao-da-home__cabeca">
            <h2 id="titulo-proximo-jogo">Próximo jogo{proximo && ` · ${proximo.confirmados} confirmados`}</h2>
          </header>
          {proximo ? (
            <ProximoJogo jogo={proximo} mensal={mensal} />
          ) : (
            <p className="estado-da-lista">Nenhum jogo agendado nas próximas semanas.</p>
          )}
          {ultimos.length > 0 && (
            <>
              <h3 className="pagina-do-mensal__subtitulo">Últimos jogos</h3>
              <ListaDeJogos jogos={ultimos} />
            </>
          )}
        </section>

        <aside className="pagina-do-mensal__lado">
          {admin && <SolicitacoesPendentes peladaId={mensal.id} />}
          <MensalistasDoMensal mensal={mensal} />
          {admin && (
            <Link to={`/avulsos/novo?mensal=${mensal.id}`} className="botao botao--dourado">
              + Marcar jogo extra
            </Link>
          )}
          <section className="cartao secao-da-home" aria-labelledby="titulo-ranking">
            <header className="secao-da-home__cabeca">
              <h2 id="titulo-ranking">Ranking</h2>
            </header>
            <div className="estado-da-lista estado-da-lista--vazia">
              <Icone nome="confirmado" className="estado-da-lista__marca" />
              <p>Ranking após o 1º jogo finalizado.</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

/**
 * O próximo jogo em destaque: data, horário e local, o relógio no dia do jogo, as vagas (número neutro),
 * a presença (até o início, pela chave, sem selo repetindo o estado) e compartilhar.
 */
function ProximoJogo({ jogo, mensal }: { jogo: JogoResumo; mensal: Mensal }) {
  const relogio = useRelogioDoJogo(jogo)
  const aberto = relogio.fase === 'marcado' || relogio.fase === 'comecaHoje'
  return (
    <article className="proximo-jogo">
      <div>
        <span className="eyebrow eyebrow--claro">{jogo.nome}</span>
        <strong className="proximo-jogo__quando">{dataEHora(jogo.inicio)}</strong>
        <RelogioCompacto estado={relogio} />
        <span>
          {horario(jogo.inicio, jogo.fim)} · {jogo.local}
        </span>
        <span className="proximo-jogo__vagas">
          {jogo.confirmados} de {jogo.vagas} vagas
        </span>
      </div>
      <div className="proximo-jogo__acoes">
        {aberto && <ChaveDaMinhaPresenca jogo={jogo} />}
        {relogio.fase !== 'cancelado' && <BotaoCompartilhar divulgacao={divulgacaoDoProximoJogo(mensal, jogo)} link={linkDoJogo(jogo.id)} className="botao botao--pequeno botao--contorno">
            Compartilhar
          </BotaoCompartilhar>}
        <Link to={`/jogos/${jogo.id}`} className="acao-dourada">
          Ver detalhes →
        </Link>
      </div>
    </article>
  )
}
