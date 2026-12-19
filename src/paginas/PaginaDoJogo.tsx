import { Link, useParams, useSearchParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Abas, { PainelDaAba } from '../componentes/Abas.tsx'
import Icone from '../componentes/Icone.tsx'
import AcoesDoAdmin from '../jogos/AcoesDoAdmin.tsx'
import { abaDoPosJogo } from '../jogos/avaliacao.ts'
import AvaliacaoDoJogo from '../jogos/AvaliacaoDoJogo.tsx'
import { useJogo, type Jogo } from '../jogos/api.ts'
import CompartilharPelada from '../jogos/CompartilharPelada.tsx'
import EncerrarPartida from '../jogos/EncerrarPartida.tsx'
import { fichaDoJogo, quandoDoJogo, separarJogadores } from '../jogos/detalhes.ts'
import { divulgacaoDoJogo, linkDoJogo, textoDaLista } from '../jogos/divulgacao.ts'
import EstatisticasDoJogo from '../jogos/EstatisticasDoJogo.tsx'
import { partesDe } from '../jogos/formato.ts'
import JogadoresDoJogo from '../jogos/JogadoresDoJogo.tsx'
import PresencaNoJogo from '../jogos/PresencaNoJogo.tsx'
import ResultadosDoJogo from '../jogos/ResultadosDoJogo.tsx'
import type { EstadoDoRelogio } from '../jogos/relogio.ts'
import { RelogioDoJogo } from '../jogos/RelogioDoJogo.tsx'
import { useRelogioDoJogo } from '../jogos/useRelogioDoJogo.ts'

type AbaDoPosJogo = 'avaliacao' | 'resultados'
type AbaDoJogo = 'info' | 'jogadores' | 'estatisticas' | AbaDoPosJogo

const ROTULOS_DO_POS_JOGO: Record<AbaDoPosJogo, string> = { avaliacao: 'Avaliação', resultados: 'Resultados' }

/**
 * /jogos/:id em abas (a aba fica na URL, ?aba=jogadores): Info (dados, relógio, minha presença, compartilhar e,
 * para os admins, editar e cancelar), Jogadores (as listas; para os admins, chave da presença, menu ⋮, convidar e admins),
 * Estatísticas (a súmula: para os admins, ao vivo com contadores, cronômetro e Encerrar partida; para os outros, só leitura)
 * e, depois do fim, uma quarta aba: Avaliação (aberta ou encerrada) ou Resultados (ranking publicado).
 * ?aba=avaliacao e ?aba=resultados levam à quarta aba que existir (o link da home segue valendo depois da publicação).
 */
export default function PaginaDoJogo() {
  const { id = '' } = useParams()
  const jogo = useJogo(id)

  if (jogo.isPending) return <p className="carregando">Carregando...</p>
  if (jogo.isError) return <JogoIndisponivel erro={jogo.error} tentarDeNovo={() => jogo.refetch()} />
  return <AbasDoJogo jogo={jogo.data} />
}

function abaPedida(pedida: string | null, posJogo: AbaDoPosJogo | null): AbaDoJogo {
  if (pedida === 'jogadores' || pedida === 'estatisticas') return pedida
  if (pedida === 'avaliacao' || pedida === 'resultados') return posJogo ?? 'info'
  return 'info'
}

function useAbaNaUrl(posJogo: AbaDoPosJogo | null) {
  const [parametros, setParametros] = useSearchParams()
  const aba = abaPedida(parametros.get('aba'), posJogo)
  const trocar = (nova: AbaDoJogo) => setParametros(nova === 'info' ? {} : { aba: nova }, { replace: true })
  return [aba, trocar] as const
}

function AbasDoJogo({ jogo }: { jogo: Jogo }) {
  // Back antigo (sem a avaliação no jogo): sem a quarta aba.
  const posJogo = abaDoPosJogo(jogo.avaliacao?.fase)
  const [aba, trocarAba] = useAbaNaUrl(posJogo)
  const relogio = useRelogioDoJogo(jogo)
  // Minha presença, editar e cancelar: só antes do início. Os admins gerem a lista até o fim do jogo.
  const aberto = relogio.fase === 'marcado' || relogio.fase === 'comecaHoje'
  const podeGerir = jogo.souAdministrador && (aberto || relogio.fase === 'aoVivo')

  return (
    <div className="fundo-do-jogo">
      <div className="conteudo pagina-do-jogo">
        <header className="topo-do-jogo">
          <div className="topo-do-jogo__nome">
            <p className="cabeca-do-jogo__tipo">
              <span className="eyebrow">{jogo.tipo === 'mensal' ? 'Mensal' : 'Avulso'}</span>
              {jogo.mensalId && jogo.nomeDoMensal && <Link to={`/mensais/${jogo.mensalId}`}>{jogo.nomeDoMensal}</Link>}
            </p>
            <h1 id="nome-do-jogo">{jogo.dados.nome}</h1>
          </div>
          <Abas
            rotulo="Seções do jogo"
            prefixo="jogo"
            ativa={aba}
            aoTrocar={trocarAba}
            abas={[
              { id: 'info', rotulo: 'Info' },
              { id: 'jogadores', rotulo: 'Jogadores', contagem: jogo.jogadores.length },
              { id: 'estatisticas', rotulo: 'Estatísticas' },
              ...(posJogo ? [{ id: posJogo, rotulo: ROTULOS_DO_POS_JOGO[posJogo] }] : []),
            ]}
          />
        </header>
        <PainelDaAba prefixo="jogo" aba={aba} className="painel-do-jogo">
          {aba === 'info' && (
            <InfoDoJogo jogo={jogo} relogio={relogio} aberto={aberto} verJogadores={() => trocarAba('jogadores')} verPosJogo={() => posJogo && trocarAba(posJogo)} />
          )}
          {aba === 'jogadores' && <JogadoresDoJogo jogo={jogo} podeGerir={podeGerir} aberto={aberto} />}
          {aba === 'estatisticas' && <EstatisticasDoJogo jogo={jogo} relogio={relogio} />}
          {aba === 'avaliacao' && <AvaliacaoDoJogo jogo={jogo} />}
          {aba === 'resultados' && <ResultadosDoJogo jogoId={jogo.id} />}
        </PainelDaAba>
      </div>
    </div>
  )
}

type PropsDaInfo = { jogo: Jogo; relogio: EstadoDoRelogio; aberto: boolean; verJogadores: () => void; verPosJogo: () => void }

/** Aba Info: os dados do jogo e, ao lado, o relógio, a minha presença, as ações dos admins e compartilhar; embaixo, o resumo das listas. */
function InfoDoJogo({ jogo, relogio, aberto, verJogadores, verPosJogo }: PropsDaInfo) {
  const grupos = separarJogadores(jogo.jogadores)
  const link = linkDoJogo(jogo.id)

  return (
    <div className="info-do-jogo">
      <section className="cartao cabeca-do-jogo" aria-labelledby="nome-do-jogo">
        <div className="cabeca-do-jogo__dados">
          <p className="cabeca-do-jogo__quando">
            <Icone nome="relogio" />
            {quandoDoJogo(jogo)}
          </p>
          <p className="cabeca-do-jogo__local">
            <Icone nome="local" />
            {jogo.dados.local}
          </p>
          <dl className="ficha-do-jogo">
            {fichaDoJogo(jogo.dados).map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="cabeca-do-jogo__lado">
          {relogio.fase === 'cancelado' ? (
            <p className="aviso aviso--erro jogo-cancelado" role="status">
              Jogo cancelado
            </p>
          ) : (
            <RelogioDoJogo estado={relogio} fimAs={partesDe(jogo.fim).hora} />
          )}
          {relogio.fase === 'aoVivo' && jogo.souAdministrador && <EncerrarPartida jogoId={jogo.id} />}
          <AvisoDaAvaliacao avaliacao={jogo.avaliacao} abrir={verPosJogo} />
          {aberto && (
            <>
              <PresencaNoJogo jogo={jogo} confirmados={grupos.confirmados.length} />
              {jogo.souAdministrador && <AcoesDoAdmin jogo={jogo} />}
            </>
          )}
          {relogio.fase !== 'cancelado' && <CompartilharPelada divulgacao={divulgacaoDoJogo(jogo)} link={link} lista={textoDaLista(jogo, link)} />}
        </div>
      </section>
      <ul className="resumo-dos-jogadores" aria-label="Resumo dos jogadores">
        {[
          ['Confirmados', `${grupos.confirmados.length}/${jogo.dados.vagas}`],
          ['Na espera', grupos.espera.length],
          ['Não vão', grupos.naoVao.length],
          ['Sem resposta', grupos.semResposta.length],
        ].map(([rotulo, valor]) => (
          <li key={rotulo}>
            <button type="button" className="resumo-dos-jogadores__item" onClick={verJogadores}>
              <b>{valor}</b>
              <span>{rotulo}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** "11:00 · 21/12": o prazo é 24 h depois do fim, então a hora sozinha parecia ser a de hoje. */
function prazoDaAvaliacao(terminaEm: string) {
  const { hora, dia } = partesDe(terminaEm)
  return `${hora} · ${dia}`
}

/** Depois do fim: com a avaliação aberta, o prazo e "Avaliar agora"; publicado, "Ver resultados". */
function AvisoDaAvaliacao({ avaliacao, abrir }: { avaliacao: Jogo['avaliacao']; abrir: () => void }) {
  // Back antigo (sem a avaliação no jogo): sem aviso.
  if (avaliacao?.fase === 'publicada')
    return (
      <button type="button" className="botao botao--dourado" onClick={abrir}>
        Ver resultados
      </button>
    )
  if (avaliacao?.fase !== 'aberta' || !avaliacao.terminaEm) return null
  return (
    <div className="aviso aviso--sucesso aviso-da-avaliacao" role="status">
      <strong>Avaliação aberta</strong>
      <span>Avalie até {prazoDaAvaliacao(avaliacao.terminaEm)}</span>
      <button type="button" className="botao botao--dourado botao--pequeno" onClick={abrir}>
        Avaliar agora
      </button>
    </div>
  )
}

function JogoIndisponivel({ erro, tentarDeNovo }: { erro: Error; tentarDeNovo: () => void }) {
  const naoEncontrado = erro instanceof ErroDaApi && erro.status === 404
  return (
    <div className="fundo-do-jogo pagina-centralizada">
      <section className="cartao cartao-de-aviso" role="alert">
        <span className="eyebrow">Jogo</span>
        <h1>{naoEncontrado ? 'Jogo não encontrado' : 'Não deu para abrir'}</h1>
        <p>{naoEncontrado ? 'Jogo não encontrado ou você não participa dele.' : 'Não deu para carregar o jogo agora. Tente de novo em instantes.'}</p>
        <div className="cartao-de-aviso__acoes">
          {!naoEncontrado && (
            <button type="button" className="botao botao--secundario" onClick={tentarDeNovo}>
              Tentar de novo
            </button>
          )}
          <Link to="/" className="botao">
            Voltar ao início
          </Link>
        </div>
      </section>
    </div>
  )
}
