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
import { linhasDaSumula, mensagemDaSumula } from './sumula.ts'
import TotaisDoJogo from './TotaisDoJogo.tsx'

/** Súmula dos admins com o jogo rolando: os totais, o cronômetro e, por jogador confirmado, os quatro contadores com − e +. */
export default function SumulaAoVivo({ jogo }: { jogo: Jogo }) {
  const consulta = useEstatisticas(jogo.id, true)
  const { pendentes, lancar, erro } = useLancarEstatisticas(jogo.id)
  const linhas = linhasDaSumula(separarJogadores(jogo.jogadores).confirmados, consulta.data ?? [], pendentes)

  return (
    <>
      <div className="sumula-do-jogo">
        <header className="sumula-do-jogo__topo">
          <TotaisDoJogo linhas={linhas} />
          <CronometroDaPartida jogoId={jogo.id} />
        </header>
        <Link to={`/jogos/${jogo.id}/convidar`} className="link-da-tela">
          Adicionar jogador
          <Icone nome="avancar" />
        </Link>
        <section className="sumula" aria-label="Súmula">
          {erro && (
            <p className="aviso aviso--erro" role="alert">
              {mensagemDaSumula(erro)}
            </p>
          )}
          <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Nenhum jogador confirmado. Adicione quem está jogando.">
            <ul className="sumula__linhas">
              {linhas.map((linha) => (
                <li key={linha.usuarioId} className="sumula__linha">
                  <div className="sumula__jogador">
                    <Avatar usuarioId={linha.usuarioId} nome={linha.nome} foto={linha.fotoAtualizadaEm} posicao={linha.posicao} />
                    <span className="nome-do-jogador">
                      <strong>{linha.nome}</strong>
                      <small>{linha.nomeCompleto}</small>
                    </span>
                  </div>
                  <ContadoresDaSumula linha={linha} lancar={lancar} />
                </li>
              ))}
            </ul>
          </EstadoDaLista>
        </section>
      </div>
      <BarraFixa>
        <EncerrarPartida jogoId={jogo.id} />
      </BarraFixa>
    </>
  )
}
