import { Link, useParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Icone from '../componentes/Icone.tsx'
import AcoesDoOrganizador from '../jogos/AcoesDoOrganizador.tsx'
import { useJogo, type Jogo } from '../jogos/api.ts'
import CompartilharPelada from '../jogos/CompartilharPelada.tsx'
import ConviteDoJogo from '../jogos/ConviteDoJogo.tsx'
import { fichaDoJogo, quandoDoJogo, separarJogadores } from '../jogos/detalhes.ts'
import { divulgacaoDoJogo, linkDoJogo, textoDaLista } from '../jogos/divulgacao.ts'
import { partesDe } from '../jogos/formato.ts'
import ListasDoJogo from '../jogos/ListasDoJogo.tsx'
import PresencaNoJogo from '../jogos/PresencaNoJogo.tsx'
import { RelogioDoJogo } from '../jogos/RelogioDoJogo.tsx'
import { useRelogioDoJogo } from '../jogos/useRelogioDoJogo.ts'

/**
 * /jogos/:id: os dados do jogo, o relógio (começa em, ao vivo, encerrado), a minha presença, compartilhar (imagem e lista),
 * as listas de jogadores e, para o organizador, as ações e o convite.
 */
export default function PaginaDoJogo() {
  const { id = '' } = useParams()
  const jogo = useJogo(id)

  if (jogo.isPending) return <p className="carregando">Carregando...</p>
  if (jogo.isError) return <JogoIndisponivel erro={jogo.error} tentarDeNovo={() => jogo.refetch()} />
  return <DetalhesDoJogo jogo={jogo.data} />
}

function DetalhesDoJogo({ jogo }: { jogo: Jogo }) {
  const relogio = useRelogioDoJogo(jogo)
  // Presença, ajustes e convite só antes do início, pelo relógio (a presença fecha quando o jogo começa).
  const aberto = relogio.fase === 'marcado' || relogio.fase === 'comecaHoje'
  const confirmados = separarJogadores(jogo.jogadores).confirmados.length
  // O link de convite é só do avulso solto; o avulso de um mensal usa o convite do mensal.
  const link = linkDoJogo(jogo.id)
  const codigoDoConvite = aberto && jogo.souOrganizador && jogo.tipo === 'avulso' && !jogo.mensalId ? jogo.codigoConvite : null

  return (
    <div className="fundo-do-jogo">
      <div className="conteudo pagina-do-jogo">
        <section className="cartao cabeca-do-jogo" aria-labelledby="nome-do-jogo">
          <div className="cabeca-do-jogo__dados">
            <p className="cabeca-do-jogo__tipo">
              <span className="eyebrow">{jogo.tipo === 'mensal' ? 'Mensal' : 'Avulso'}</span>
              {jogo.mensalId && jogo.nomeDoMensal && <Link to={`/mensais/${jogo.mensalId}`}>{jogo.nomeDoMensal}</Link>}
            </p>
            <h1 id="nome-do-jogo">{jogo.dados.nome}</h1>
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
            {aberto && (
              <>
                <PresencaNoJogo jogo={jogo} confirmados={confirmados} />
                {jogo.souOrganizador && <AcoesDoOrganizador jogo={jogo} />}
              </>
            )}
            {relogio.fase !== 'cancelado' && <CompartilharPelada divulgacao={divulgacaoDoJogo(jogo)} link={link} lista={textoDaLista(jogo, link)} />}
          </div>
        </section>
        <div className={codigoDoConvite ? 'pagina-do-jogo__corpo pagina-do-jogo__corpo--com-convite' : 'pagina-do-jogo__corpo'}>
          <ListasDoJogo jogo={jogo} podeAjustar={aberto && jogo.souOrganizador} />
          {codigoDoConvite && <ConviteDoJogo jogo={jogo} codigo={codigoDoConvite} />}
        </div>
      </div>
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
