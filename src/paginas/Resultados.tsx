import { useState } from 'react'
import { Link } from 'react-router'
import { informDe } from '../cartinha/especiais.ts'
import Carrossel from '../componentes/Carrossel.tsx'
import Icone from '../componentes/Icone.tsx'
import TelaCheia from '../componentes/TelaCheia.tsx'
import type { Jogo, Resultado } from '../jogos/api.ts'
import { formatarNota } from '../jogos/avaliacao.ts'
import BolaBucha from '../jogos/BolaBucha.tsx'
import CartaDaPartida from '../jogos/CartaDaPartida.tsx'
import CartaDoRanking from '../jogos/CartaDoRanking.tsx'
import CompartilharDestaques from '../jogos/CompartilharDestaques.tsx'
import ComResultado from '../jogos/ComResultado.tsx'
import { linkDoJogo } from '../jogos/divulgacao.ts'
import ListasDoRanking from '../jogos/ListasDoRanking.tsx'
import MeuResultado from '../jogos/MeuResultado.tsx'
import NumerosDaPartida from '../jogos/NumerosDaPartida.tsx'
import PodioDeCartas from '../jogos/PodioDeCartas.tsx'
import { destaquesPresentes, textoDosDestaques, tituloDoRanking, valorDoRanking, type DestaquePresente, type Rankings } from '../jogos/resultado.ts'

/** /jogos/:id/resultados: as três cartas em segredo, a maior nota e os números da partida. */
export const AberturaDosResultados = () => <ComResultado>{(jogo, resultado) => <Abertura jogo={jogo} resultado={resultado} />}</ComResultado>

/** /jogos/:id/resultados/destaques: uma carta por destaque. */
export const DestaquesDaPartida = () => <ComResultado>{(jogo, resultado) => <Destaques jogo={jogo} rankings={resultado.rankings} destaques={destaquesPresentes(resultado.destaques)} />}</ComResultado>

/** /jogos/:id/resultados/ranking: todas as listas da partida. */
export const ResultadoCompleto = () => (
  <ComResultado>
    {(jogo, resultado) => (
      <TelaCheia titulo={jogo.dados.nome ?? 'Resultado completo'} larga>
        <ListasDoRanking rankings={resultado.rankings} soNaNota={<BolaBucha resultado={resultado} />}>
          <MeuResultado meu={resultado.meuResultado} />
        </ListasDoRanking>
      </TelaCheia>
    )}
  </ComResultado>
)

function Abertura({ jogo, resultado }: { jogo: Jogo; resultado: Resultado }) {
  const pagina = `/jogos/${jogo.id}/resultados`
  const melhor = resultado.destaques.melhorDaPartida
  const temDestaques = destaquesPresentes(resultado.destaques).length > 0
  return (
    <TelaCheia
      titulo="Resultados"
      palco
      barra={
        <Link to={`${pagina}/${temDestaques ? 'destaques' : 'ranking'}`} className="botao botao--grande botao--dourado">
          {temDestaques ? 'Ver resultados' : 'Resultado completo'}
          <Icone nome="avancar" className="icone icone--mini" />
        </Link>
      }
    >
      <div className="abertura-dos-resultados">
        <PodioDeCartas />
        <p className="abertura-dos-resultados__chamada">Descubra quem foi o melhor em campo</p>
        {melhor && (
          <p className="abertura-dos-resultados__nota">
            Maior nota <strong>{formatarNota(melhor.valor)}</strong>
          </p>
        )}
        {temDestaques && (
          <Link to={`${pagina}/ranking`} className="link-da-tela">
            Resultado completo
            <Icone nome="avancar" />
          </Link>
        )}
      </div>
      <NumerosDaPartida nomeDoJogo={jogo.dados.nome ?? 'A partida'} resultado={resultado} />
    </TelaCheia>
  )
}

function Destaques({ jogo, rankings, destaques }: { jogo: Jogo; rankings: Rankings; destaques: DestaquePresente[] }) {
  const [indice, setIndice] = useState(0)
  const nome = jogo.dados.nome ?? 'partida'
  const atual = destaques[indice]
  return (
    <TelaCheia
      titulo="Destaques"
      palco
      acao={atual && <CompartilharDestaques titulo={`Destaques de ${nome}`} texto={textoDosDestaques(nome, destaques, `${linkDoJogo(jogo.id)}/resultados`)} />}
      barra={
        <Link to={`/jogos/${jogo.id}/resultados/ranking`} className="botao botao--grande botao--dourado">
          Resultado completo
        </Link>
      }
    >
      {atual ? (
        <div className="destaques-da-partida">
          <Carrossel rotulo="Destaques da partida" indice={indice} aoMudar={setIndice} itens={destaques.map((destaque) => cartaDoDestaque(destaque, rankings))} />
          <ValorDoDestaque destaque={atual} />
        </div>
      ) : (
        <p className="estado-da-lista">Esta partida não teve destaques.</p>
      )}
    </TelaCheia>
  )
}

/** O melhor da partida vai de inform e o pior, de Bola Bucha; os outros, na carta simples. */
const cartaDoDestaque = ({ chave, titulo, quem, porExtenso }: DestaquePresente, rankings: Rankings) => ({
  id: chave,
  rotulo: `${titulo}: ${quem.nome}, ${porExtenso}`,
  conteudo:
    chave === 'melhorDaPartida' || chave === 'bolaBucha' ? (
      <CartaDoRanking premio={chave === 'bolaBucha' ? 'bucha' : informDe(quem.cartaBase)} quem={quem} rankings={rankings} />
    ) : (
      <CartaDaPartida nome={quem.nome} posicao={quem.posicaoEmCampo} jogador={{ usuarioId: quem.usuarioId, foto: quem.fotoAtualizadaEm }} />
    ),
})

/** Embaixo da carta: o título do destaque, o ícone e o número que o deu. */
const ValorDoDestaque = ({ destaque }: { destaque: DestaquePresente }) => (
  <div className="valor-do-destaque" key={destaque.chave}>
    <h2>{destaque.titulo}</h2>
    <p className="valor-do-destaque__numero">
      <Icone nome={destaque.icone} />
      <strong>{valorDoRanking(destaque.ranking, destaque.quem.valor)}</strong>
    </p>
    <small>{tituloDoRanking(destaque.ranking)}</small>
  </div>
)
