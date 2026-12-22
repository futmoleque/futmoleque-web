import { Link, useParams, useSearchParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import CartaDePremio from '../cartinha/CartaDePremio.tsx'
import Icone from '../componentes/Icone.tsx'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useMensal, useRankingDoMensal } from '../jogos/api.ts'
import EstadoDaLista from '../jogos/EstadoDaLista.tsx'
import ListasDoRanking from '../jogos/ListasDoRanking.tsx'
import TopDoze from '../jogos/TopDoze.tsx'
import { compararMeses, mesDeAgora, nomeDoMes, periodoDoEndereco, PRIMEIRO_MES, somarMeses, textoDoMes, type Mes, type Periodo } from '../jogos/periodo.ts'

/**
 * /mensais/:id/ranking?ano=2026 ou ?mes=2026-12: as partidas publicadas do período somadas (a nota é a média).
 * O mês só abre depois que termina; o ano fica aberto, e o top 12 do ano, com as cartas, sai quando ele termina.
 */
export default function RankingDoMensal() {
  const { id = '' } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const atual = mesDeAgora()
  const periodo = periodoDoEndereco(parametros, atual.ano)
  const mes = mesDo(periodo)
  const mensal = useMensal(id)
  const ranking = useRankingDoMensal(id, periodo, !mes || compararMeses(mes, atual) < 0)
  const partidas = Number(ranking.data?.partidas ?? 0)
  const fechado = !mes || (compararMeses(mes, atual) < 0 && !temStatus(ranking.error, 409))
  const anoFechado = periodo.ano < atual.ano
  const irPara = (novo: Periodo) => setParametros(noEndereco(novo), { replace: true })

  if (temStatus(ranking.error, 404) || temStatus(mensal.error, 404)) return <MensalNaoEncontrado />
  return (
    <TelaCheia titulo={mes ? 'Ranking do mês' : 'Ranking do ano'} larga>
      <header className="ranking-do-mensal__cabeca">
        <div className="ranking-do-mensal__nome">
          <h2>{mensal.data?.nome}</h2>
          <p role="status">{fechado && ranking.data && rotuloDasPartidas(partidas)}</p>
        </div>
        <TipoDePeriodo mensal={Boolean(mes)} ano={{ ano: periodo.ano }} mes={mes ?? ultimoFechado(atual)} />
      </header>
      {mes ? (
        <TrocaDePeriodo nome={nomeDoMes(mes)} unidade="mês" temAnterior={compararMeses(mes, PRIMEIRO_MES) > 0} temProximo={compararMeses(mes, atual) < 0} aoTrocar={(passo) => irPara(somarMeses(mes, passo))} />
      ) : (
        <TrocaDePeriodo nome={String(periodo.ano)} unidade="ano" temAnterior={periodo.ano > PRIMEIRO_MES.ano} temProximo={periodo.ano < atual.ano} aoTrocar={(passo) => irPara({ ano: periodo.ano + passo })} />
      )}
      {mes && !fechado ? (
        <MesEmJogo mes={mes} />
      ) : (
        <EstadoDaLista
          consulta={ranking}
          vazia={partidas === 0}
          marca="coroa"
          ajuda={mes ? `Nenhuma partida com ranking publicado em ${nomeDoMes(mes).toLowerCase()}.` : `Nenhuma partida com ranking publicado em ${periodo.ano}. Depois da primeira, a classificação aparece aqui.`}
        >
          {!mes && !anoFechado && <p className="recado-do-ano">O top 12 do ano sai em 1º de janeiro de {periodo.ano + 1}.</p>}
          {ranking.data && <ListasDoRanking rankings={ranking.data.rankings} depoisDoPodio={(mes || anoFechado) && <TopDoze premio={mes ? 'mes' : 'ano'} rankings={ranking.data.rankings} />} />}
        </EstadoDaLista>
      )}
    </TelaCheia>
  )
}

const mesDo = ({ ano, mes }: Periodo): Mes | null => (mes === undefined ? null : { ano, mes })
const noEndereco = (periodo: Periodo): Record<string, string> => {
  const mes = mesDo(periodo)
  return mes ? { mes: textoDoMes(mes) } : { ano: String(periodo.ano) }
}

/** O último mês que já terminou; antes do primeiro terminar, ele mesmo, ainda em jogo. */
function ultimoFechado(atual: Mes) {
  const anterior = somarMeses(atual, -1)
  return compararMeses(anterior, PRIMEIRO_MES) < 0 ? PRIMEIRO_MES : anterior
}

const temStatus = (erro: Error | null, status: number) => erro instanceof ErroDaApi && erro.status === status
const rotuloDasPartidas = (partidas: number) => (partidas === 1 ? '1 partida' : `${partidas} partidas`)

function TipoDePeriodo({ mensal, ano, mes }: { mensal: boolean; ano: Periodo; mes: Mes }) {
  return (
    <nav className="tipo-de-periodo" aria-label="Período do ranking">
      <Link replace to={{ search: `?${new URLSearchParams(noEndereco(ano))}` }} aria-current={mensal ? undefined : 'page'}>
        Ano
      </Link>
      <Link replace to={{ search: `?${new URLSearchParams(noEndereco(mes))}` }} aria-current={mensal ? 'page' : undefined}>
        Mês
      </Link>
    </nav>
  )
}

type PropsDaTroca = { nome: string; unidade: 'ano' | 'mês'; temAnterior: boolean; temProximo: boolean; aoTrocar: (passo: 1 | -1) => void }

function TrocaDePeriodo({ nome, unidade, temAnterior, temProximo, aoTrocar }: PropsDaTroca) {
  return (
    <div className="troca-de-periodo" role="group" aria-label={`Trocar de ${unidade}`}>
      <button type="button" className="botao-de-icone" aria-label={`${unidade === 'ano' ? 'Ano' : 'Mês'} anterior`} disabled={!temAnterior} onClick={() => aoTrocar(-1)}>
        <Icone nome="voltar" />
      </button>
      <strong aria-live="polite">{nome}</strong>
      <button type="button" className="botao-de-icone" aria-label={`Próximo ${unidade}`} disabled={!temProximo} onClick={() => aoTrocar(1)}>
        <Icone nome="avancar" />
      </button>
    </div>
  )
}

/** O mês ainda não terminou: a carta em segredo e quando ela sai. */
function MesEmJogo({ mes }: { mes: Mes }) {
  return (
    <section className="mes-em-jogo" aria-labelledby="titulo-mes-em-jogo">
      <CartaDePremio premio="mes" nome="Quem será?" nota="?" numeros={[]} />
      <div>
        <h2 id="titulo-mes-em-jogo">O mês ainda está em jogo</h2>
        <p>O ranking e o top 12 abrem em 1º de {nomeDoMes(somarMeses(mes, 1)).toLowerCase()}, quando o mês terminar.</p>
      </div>
    </section>
  )
}

const MensalNaoEncontrado = () => (
  <TelaCheia titulo="Ranking">
    <section className="cartao cartao-de-aviso" role="alert">
      <h2>Mensal não encontrado</h2>
      <p>Esse mensal não existe ou você não participa dele.</p>
    </section>
  </TelaCheia>
)
