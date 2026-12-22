import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { BarraFixa } from '../componentes/TelaCheia.tsx'
import { useEstatisticas, useLancarEstatisticas, type Jogo } from './api.ts'
import Avatar from './Avatar.tsx'
import ContadoresDaSumula from './ContadoresDaSumula.tsx'
import CronometroDaPartida from './CronometroDaPartida.tsx'
import { separarJogadores } from './detalhes.ts'
import EncerrarPartida from './EncerrarPartida.tsx'
import EstadoDaLista from './EstadoDaLista.tsx'
import FinalizarEstatisticas from './FinalizarEstatisticas.tsx'
import { contagem } from './momento.ts'
import NomeDoJogador from './NomeDoJogador.tsx'
import PorTime from './PorTime.tsx'
import { linhasDaSumula, mensagemDaSumula, totaisDaSumula } from './sumula.ts'
import TotaisDoJogo from './TotaisDoJogo.tsx'

type Props = {
  jogo: Jogo
  /** Depois do jogo: quanto falta (ms) para a votação abrir sozinha. Com o jogo rolando, nada. */
  lancamento?: number
}

/**
 * Súmula dos admins: os totais e, por jogador confirmado, os quatro contadores com − e +. Com o jogo rolando, o cronômetro
 * e Encerrar partida; depois dele, o prazo e Finalizar estatísticas.
 */
export default function SumulaAoVivo({ jogo, lancamento }: Props) {
  const rolando = lancamento === undefined
  const consulta = useEstatisticas(jogo.id, true)
  const { pendentes, lancar, erro } = useLancarEstatisticas(jogo.id)
  const linhas = linhasDaSumula(separarJogadores(jogo.jogadores).confirmados, consulta.data ?? [], pendentes)

  return (
    <>
      <div className="sumula-do-jogo">
        <header className="sumula-do-jogo__topo">
          <TotaisDoJogo rotulo="Totais do jogo" valores={totaisDaSumula(linhas)} />
          {rolando ? <CronometroDaPartida jogoId={jogo.id} /> : <PrazoDoLancamento falta={lancamento} />}
        </header>
        {rolando && (
          <Link to={`/jogos/${jogo.id}/convidar`} className="link-da-tela">
            Adicionar jogador
            <Icone nome="avancar" />
          </Link>
        )}
        <section className="sumula" aria-label="Súmula">
          {erro && (
            <p className="aviso aviso--erro" role="alert">
              {mensagemDaSumula(erro)}
            </p>
          )}
          <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda={rolando ? 'Nenhum jogador confirmado. Adicione quem está jogando.' : 'Ninguém jogou esta partida.'}>
            <PorTime itens={linhas} className="sumula__linhas">
              {(linha) => (
                <li key={linha.usuarioId} className="sumula__linha">
                  <div className="sumula__jogador">
                    <Avatar usuarioId={linha.usuarioId} nome={linha.nome} foto={linha.fotoAtualizadaEm} posicao={linha.posicao} />
                    <NomeDoJogador jogador={linha} />
                  </div>
                  <ContadoresDaSumula linha={linha} lancar={lancar} />
                </li>
              )}
            </PorTime>
          </EstadoDaLista>
        </section>
      </div>
      <BarraFixa>{rolando ? <EncerrarPartida jogoId={jogo.id} /> : <FinalizarEstatisticas jogoId={jogo.id} />}</BarraFixa>
    </>
  )
}

const PrazoDoLancamento = ({ falta }: { falta: number }) => (
  <div className="prazo-do-lancamento">
    <strong>{contagem(falta)}</strong>
    <p>para fechar os números. Depois disso a votação abre sozinha e cada jogador confere os dele.</p>
  </div>
)
