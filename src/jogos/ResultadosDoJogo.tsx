import { useState } from 'react'
import { ErroDaApi } from '../api/cliente.ts'
import Abas, { PainelDaAba } from '../componentes/Abas.tsx'
import Icone from '../componentes/Icone.tsx'
import { useResultado, type Resultado } from './api.ts'
import { formatarNota } from './avaliacao.ts'
import { rotuloDaPosicao } from './detalhes.ts'
import EstadoDaLista from './EstadoDaLista.tsx'
import { DESTAQUES, RANKINGS, separarPodio, valorDoRanking, type ChaveDoRanking } from './resultado.ts'
import { ESTATISTICAS, valoresDe } from './sumula.ts'

type Linha = Resultado['rankings']['nota'][number]

/**
 * Aba Resultados (ranking publicado): os destaques da partida no topo; embaixo, à esquerda, o seletor das listas
 * (Nota, Gols, Assistências, Defesas e Desarmes) com o pódio e o resto; à direita, o meu resultado e os números.
 */
export default function ResultadosDoJogo({ jogoId }: { jogoId: string }) {
  const resultado = useResultado(jogoId)

  if (resultado.error instanceof ErroDaApi && resultado.error.status === 409) return <AindaNaoSaiu />
  return (
    <div className="resultados-do-jogo">
      <EstadoDaLista consulta={resultado} vazia={false} marca="bola" ajuda="">
        {resultado.data && (
          <>
            <Destaques destaques={resultado.data.destaques} />
            <div className="resultados-do-jogo__corpo">
              <Ranking rankings={resultado.data.rankings} />
              <div className="resultados-do-jogo__lado">
                <MeuResultado meu={resultado.data.meuResultado} />
                <NumerosDaPartida resultado={resultado.data} />
              </div>
            </div>
          </>
        )}
      </EstadoDaLista>
    </div>
  )
}

function AindaNaoSaiu() {
  return (
    <section className="cartao avaliacao-sem-formulario" aria-label="Resultados">
      <span className="eyebrow">Resultados</span>
      <h2>O ranking ainda não saiu</h2>
      <p>Ele sai quando um admin aprovar, ou sozinho 24 h depois do fim do jogo.</p>
    </section>
  )
}

/** Os destaques que existem (nulo some): Melhor da partida em carta inform, Bola Bucha em tom de resenha. */
function Destaques({ destaques }: { destaques: Resultado['destaques'] }) {
  const presentes = DESTAQUES.flatMap((destaque) => {
    const quem = destaques[destaque.chave]
    return quem ? [{ ...destaque, quem }] : []
  })
  if (!presentes.length) return null

  return (
    <ul className="destaques-da-partida" aria-label="Destaques da partida">
      {presentes.map(({ chave, titulo, legenda, tom, valor, quem }) => (
        <li key={chave} className={tom ? `destaque-da-partida destaque-da-partida--${tom}` : 'destaque-da-partida'}>
          {tom === 'inform' && <Icone nome="coroa" className="destaque-da-partida__coroa" />}
          <span className="destaque-da-partida__titulo">{titulo}</span>
          <strong className="destaque-da-partida__nome">{quem.nome}</strong>
          <span className="destaque-da-partida__valor">{valor(quem.valor)}</span>
          <small className="destaque-da-partida__legenda">{legenda}</small>
        </li>
      ))}
    </ul>
  )
}

/** Seletor das listas em pílulas, o pódio (top 3 da lista ativa) e, embaixo, do 4º em diante. */
function Ranking({ rankings }: { rankings: Resultado['rankings'] }) {
  const [ativa, setAtiva] = useState<ChaveDoRanking>('nota')
  const { podio, resto } = separarPodio(rankings[ativa])

  return (
    <section className="cartao ranking-da-partida" aria-labelledby="titulo-ranking">
      <div className="ranking-da-partida__cabeca">
        <h2 id="titulo-ranking">Ranking</h2>
        <Abas rotulo="Listas do ranking" prefixo="ranking" ativa={ativa} aoTrocar={setAtiva} abas={RANKINGS.map(({ chave, titulo }) => ({ id: chave, rotulo: titulo }))} />
      </div>
      <PainelDaAba prefixo="ranking" aba={ativa} className="ranking-da-partida__painel">
        {podio.length ? (
          <>
            <ol className="podio" aria-label="Pódio">
              {podio.map((linha) => (
                <LinhaDoPodio key={linha.usuarioId} linha={linha} chave={ativa} />
              ))}
            </ol>
            {resto.length > 0 && (
              <ol className="ranking-da-partida__lista" aria-label="Demais colocados">
                {resto.map((linha) => (
                  <li key={linha.usuarioId} className="linha-do-ranking">
                    <span className="linha-do-ranking__posicao">{Number(linha.posicao)}º</span>
                    <span className="linha-do-ranking__nome">
                      <strong>{linha.nome}</strong>
                      <small>{rotuloDaPosicao(linha.posicaoEmCampo)}</small>
                    </span>
                    <span className="linha-do-ranking__valor">{valorDoRanking(ativa, linha.valor)}</span>
                  </li>
                ))}
              </ol>
            )}
          </>
        ) : (
          <p className="ranking-da-partida__vazio">Ninguém recebeu nota nesta partida.</p>
        )}
      </PainelDaAba>
    </section>
  )
}

function LinhaDoPodio({ linha, chave }: { linha: Linha; chave: ChaveDoRanking }) {
  const posicao = Number(linha.posicao)
  return (
    <li className={`podio__lugar podio__lugar--${Math.min(posicao, 3)}`}>
      <span className="podio__medalha">{posicao}º</span>
      <strong className="podio__nome">{linha.nome}</strong>
      <small>{rotuloDaPosicao(linha.posicaoEmCampo)}</small>
      <span className="podio__valor">{valorDoRanking(chave, linha.valor)}</span>
      <span className="podio__degrau" aria-hidden="true" />
    </li>
  )
}

function MeuResultado({ meu }: { meu: Resultado['meuResultado'] }) {
  return (
    <section className="cartao meu-resultado" aria-labelledby="titulo-meu-resultado">
      <span className="eyebrow">Você</span>
      <h2 id="titulo-meu-resultado">Meu resultado</h2>
      {meu ? (
        <div className="meu-resultado__corpo">
          <p className="meu-resultado__nota">
            <small>Nota</small>
            <strong>{meu.nota === null ? 'Sem nota' : formatarNota(meu.nota)}</strong>
          </p>
          <dl className="meu-resultado__estatisticas">
            {ESTATISTICAS.map((estatistica) => (
              <div key={estatistica.chave}>
                <dt>{estatistica.titulo}</dt>
                <dd>{valoresDe(meu.estatisticas)[estatistica.chave]}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <p>Você não jogou esta partida.</p>
      )}
    </section>
  )
}

/** Avaliações, participantes, quem não foi e quem não avaliou. */
function NumerosDaPartida({ resultado }: { resultado: Resultado }) {
  return (
    <section className="cartao numeros-da-partida" aria-labelledby="titulo-numeros">
      <h2 id="titulo-numeros">Números da partida</h2>
      <dl className="numeros-da-partida__lista">
        {[
          ['Avaliações', resultado.avaliacoes],
          ['Participantes', resultado.participantes],
          ['Não foram', resultado.naoForam],
        ].map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{Number(valor)}</dd>
          </div>
        ))}
      </dl>
      <p className="numeros-da-partida__faltaram">
        {resultado.quemNaoAvaliou.length ? (
          <>
            <b>Não avaliaram:</b> {resultado.quemNaoAvaliou.join(', ')}
          </>
        ) : (
          'Todos avaliaram.'
        )}
      </p>
    </section>
  )
}
