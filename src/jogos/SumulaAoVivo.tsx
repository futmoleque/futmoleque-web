import { useState } from 'react'
import Icone from '../componentes/Icone.tsx'
import { useEstatisticas, useLancarEstatisticas, type Jogo } from './api.ts'
import CronometroDaPartida from './CronometroDaPartida.tsx'
import { rotuloDaPosicao, separarJogadores } from './detalhes.ts'
import EncerrarPartida from './EncerrarPartida.tsx'
import EstadoDaLista from './EstadoDaLista.tsx'
import { ConvidarNoJogo } from './JogadoresDoJogo.tsx'
import { ESTATISTICAS, limitar, linhasDaSumula, MAXIMO, mensagemDaSumula, MINIMO, valoresDe, type ChaveDaEstatistica, type LinhaDaSumula } from './sumula.ts'
import TotaisDoJogo from './TotaisDoJogo.tsx'

type Props = {
  jogo: Jogo
  /** Do início ao fim: cronômetro, Adicionar jogador e Encerrar partida. Depois do fim, até a publicação, só os contadores. */
  aoVivo: boolean
  consulta: ReturnType<typeof useEstatisticas>
}

/** Súmula para os admins: os totais, o cronômetro e, por jogador confirmado, os quatro contadores com − e +. */
export default function SumulaAoVivo({ jogo, aoVivo, consulta }: Props) {
  const { pendentes, lancar, erro } = useLancarEstatisticas(jogo.id)
  const [convidando, setConvidando] = useState(false)
  const linhas = linhasDaSumula(separarJogadores(jogo.jogadores).confirmados, consulta.data ?? [], pendentes)

  function mudar(linha: LinhaDaSumula, chave: ChaveDaEstatistica, passo: number) {
    const valor = limitar(linha[chave] + passo)
    if (valor !== linha[chave]) lancar(linha.usuarioId, { ...valoresDe(linha), [chave]: valor })
  }

  return (
    <div className="sumula-do-jogo">
      <header className="sumula-do-jogo__topo">
        <TotaisDoJogo linhas={linhas} />
        {aoVivo && <CronometroDaPartida jogoId={jogo.id} />}
        {aoVivo && (
          <div className="sumula-do-jogo__acoes" role="toolbar" aria-label="Ações da partida">
            <button type="button" className="botao botao--pequeno botao--dourado" aria-expanded={convidando} onClick={() => setConvidando(!convidando)}>
              <Icone nome="adicionar" className="icone icone--mini" />
              Adicionar jogador
            </button>
            <EncerrarPartida jogoId={jogo.id} />
          </div>
        )}
      </header>
      <div className={convidando && aoVivo ? 'pagina-do-jogo__corpo pagina-do-jogo__corpo--com-painel' : 'pagina-do-jogo__corpo'}>
        <section className="cartao sumula" aria-label="Súmula">
          {erro && (
            <p className="aviso aviso--erro" role="alert">
              {mensagemDaSumula(erro)}
            </p>
          )}
          <EstadoDaLista consulta={consulta} vazia={!linhas.length} marca="bola" ajuda="Nenhum jogador confirmado. Adicione quem está jogando.">
            <ul className="sumula__linhas">
              {linhas.map((linha) => (
                <LinhaDaSumulaAoVivo key={linha.usuarioId} linha={linha} aoMudar={(chave, passo) => mudar(linha, chave, passo)} />
              ))}
            </ul>
          </EstadoDaLista>
        </section>
        {aoVivo && convidando && <ConvidarNoJogo jogo={jogo} comLink={false} aoFechar={() => setConvidando(false)} />}
      </div>
    </div>
  )
}

type PropsDaLinha = { linha: LinhaDaSumula; aoMudar: (chave: ChaveDaEstatistica, passo: number) => void }

function LinhaDaSumulaAoVivo({ linha, aoMudar }: PropsDaLinha) {
  return (
    <li className="sumula__linha">
      <div className="sumula__jogador">
        <strong>{linha.nome}</strong>
        <small>{rotuloDaPosicao(linha.posicao)}</small>
      </div>
      {ESTATISTICAS.map((estatistica) => {
        const valor = linha[estatistica.chave]
        const rotulo = `${estatistica.titulo} de ${linha.nome}`
        return (
          <div key={estatistica.chave} className="contador" role="group" aria-label={rotulo}>
            <span className="contador__rotulo">{estatistica.titulo}</span>
            <button type="button" className="contador__botao" aria-label={`${rotulo}: menos 1`} disabled={valor <= MINIMO} onClick={() => aoMudar(estatistica.chave, -1)}>
              −
            </button>
            <output className="contador__valor" aria-label={rotulo}>
              {valor}
            </output>
            <button type="button" className="contador__botao contador__botao--mais" aria-label={`${rotulo}: mais 1`} disabled={valor >= MAXIMO} onClick={() => aoMudar(estatistica.chave, 1)}>
              +
            </button>
          </div>
        )
      })}
    </li>
  )
}
