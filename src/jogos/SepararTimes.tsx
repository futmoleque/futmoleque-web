import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useNotificar } from '../componentes/notificacoes.ts'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useSalvarTimes, useSortearTimes, type JogadorNoJogo, type Jogo } from './api.ts'
import { avisoDeErro, separarJogadores } from './detalhes.ts'
import EscolhaDoTime from './EscolhaDoTime.tsx'
import QuadroDoTime from './QuadroDoTime.tsx'
import QuantosTimes from './QuantosTimes.tsx'
import { corpoDosTimes, nomeDoTime, quantidadeSugerida, SEM_TIME, timesDoJogo, timesDoSorteio, type TimePorJogador } from './times.ts'

/** Separar times (só admin): sorteia, ajusta tocando no jogador e só grava em Salvar times. */
export default function SepararTimes({ jogo }: { jogo: Jogo }) {
  const confirmados = separarJogadores(jogo.jogadores).confirmados
  const salvos = timesDoJogo(confirmados)
  const [times, setTimes] = useState(salvos)
  const [quantidade, setQuantidade] = useState(() => Math.max(0, ...Object.values(salvos)) || quantidadeSugerida(confirmados.length, Number(jogo.dados.jogadoresPorLado)))
  const [escolhendo, setEscolhendo] = useState<JogadorNoJogo | null>(null)
  const sortear = useSortearTimes(jogo.id)
  const salvar = useSalvarDaTela(jogo.id)
  const comTimes = confirmados.some(({ id }) => times[id])

  const aoSortear = () => sortear.mutateAsync(quantidade).then((sorteio) => setTimes(timesDoSorteio(sorteio.times)), salvar.avisarErro('Não deu para sortear'))

  /** Com menos times, quem estava nos que saíram fica sem time. */
  const mudarQuantidade = (nova: number) => {
    setQuantidade(nova)
    setTimes((atuais) => Object.fromEntries(Object.entries(atuais).filter(([, numero]) => numero <= nova)))
  }

  const escolher = (jogador: JogadorNoJogo, numero: number | null) => {
    setTimes((atuais) => comEscolha(atuais, jogador.id, numero))
    setEscolhendo(null)
  }

  const semTime = confirmados.filter(({ id }) => !times[id])
  return (
    <TelaCheia
      titulo="Separar times"
      larga
      barra={
        <button type="button" className="botao botao--grande botao--dourado" disabled={salvar.salvando || (!comTimes && !Object.keys(salvos).length)} onClick={() => salvar.salvar(corpoDosTimes(times, quantidade, confirmados.map(({ id }) => id)))}>
          {salvar.salvando ? 'Salvando...' : 'Salvar times'}
        </button>
      }
    >
      <QuantosTimes quantidade={quantidade} confirmados={confirmados.length} aoMudar={mudarQuantidade} />
      <button type="button" className="botao botao--grande botao--contorno-dourado" disabled={sortear.isPending} onClick={aoSortear}>
        {comTimes ? 'Sortear de novo' : 'Sortear'}
      </button>
      <p className="times-do-jogo__ajuda">O sorteio espalha as posições e equilibra os times. Toque num jogador para trocar o time dele.</p>
      <div className="times-do-jogo">
        {Array.from({ length: quantidade }, (_, i) => (
          <QuadroDoTime key={i} titulo={nomeDoTime(i + 1)} jogadores={confirmados.filter(({ id }) => times[id] === i + 1)} aoTocar={setEscolhendo} />
        ))}
        {semTime.length > 0 && <QuadroDoTime titulo={SEM_TIME} jogadores={semTime} aoTocar={setEscolhendo} />}
      </div>
      {escolhendo && (
        <EscolhaDoTime
          jogador={escolhendo}
          atual={times[escolhendo.id] ?? null}
          quantidade={quantidade}
          aoEscolher={(numero) => escolher(escolhendo, numero)}
          aoFechar={() => setEscolhendo(null)}
        />
      )}
    </TelaCheia>
  )
}

function comEscolha(times: TimePorJogador, id: string, numero: number | null): TimePorJogador {
  const outros = { ...times }
  delete outros[id]
  return numero === null ? outros : { ...outros, [id]: numero }
}

/** Grava, avisa e volta para a aba Jogadores. */
function useSalvarDaTela(jogoId: string) {
  const mutacao = useSalvarTimes(jogoId)
  const navegar = useNavigate()
  const notificar = useNotificar()
  const avisarErro = (titulo: string) => (erro: Error) => notificar(avisoDeErro(titulo, erro))

  const salvar = (corpo: ReturnType<typeof corpoDosTimes>) =>
    mutacao.mutateAsync(corpo).then(() => {
      navegar(`/jogos/${jogoId}?aba=jogadores`, { replace: true })
      notificar(
        corpo.times.length
          ? { tipo: 'sucesso', titulo: 'Times salvos', mensagem: 'Todos do jogo já veem os times.' }
          : { tipo: 'sucesso', titulo: 'Times desfeitos', mensagem: 'A lista voltou a ficar sem times.' },
      )
    }, avisarErro('Não deu para salvar os times'))

  return { salvar, salvando: mutacao.isPending, avisarErro }
}
