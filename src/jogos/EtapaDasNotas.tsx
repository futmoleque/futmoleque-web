import { useEffect, useRef, useState } from 'react'
import Carrossel from '../componentes/Carrossel.tsx'
import Icone from '../componentes/Icone.tsx'
import { useEstatisticas, type ParticipanteDaAvaliacao } from './api.ts'
import CartaDaPartida from './CartaDaPartida.tsx'
import { rotuloDaPosicao } from './detalhes.ts'
import Estrelas from './Estrelas.tsx'
import { semNota, type Notas } from './rascunhoDaAvaliacao.ts'
import { ESTATISTICAS } from './sumula.ts'

type Props = {
  jogoId: string
  outros: ParticipanteDaAvaliacao[]
  notas: Notas
  aoDarNota: (usuarioId: string, estrelas: number) => void
  /** Depois da nota do último. */
  aoTerminar: () => void
}

/** Tempo para ver as estrelas acesas antes de passar ao próximo. */
const ESPERA_DA_NOTA = 450

/** Etapa 3: uma carta por jogador, os números dele na partida e as estrelas. Tocar numa estrela passa ao próximo. */
export default function EtapaDasNotas({ jogoId, outros, notas, aoDarNota, aoTerminar }: Props) {
  const [escolhido, setEscolhido] = useState(() => Math.max(0, outros.indexOf(semNota(outros, notas)[0])))
  const passagem = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(passagem.current), [])

  // Alguém pode ter saído da lista ("Não fui") com a tela aberta.
  const indice = Math.min(escolhido, outros.length - 1)
  const atual = outros[indice]

  function irPara(destino: number) {
    clearTimeout(passagem.current)
    setEscolhido(destino)
  }

  function aoEscolher(estrelas: number, peloTeclado: boolean) {
    clearTimeout(passagem.current)
    aoDarNota(atual.usuarioId, estrelas)
    // As setas do teclado passam por cada estrela: só o toque (ou Enter) decide a nota e segue.
    if (peloTeclado) return
    passagem.current = window.setTimeout(() => (indice < outros.length - 1 ? setEscolhido(indice + 1) : aoTerminar()), ESPERA_DA_NOTA)
  }

  return (
    <>
      <Carrossel
        rotulo="Jogadores para avaliar"
        indice={indice}
        aoMudar={irPara}
        itens={outros.map((outro) => ({
          id: outro.usuarioId,
          rotulo: outro.nome,
          conteudo: <CartaDaPartida nome={outro.nome} posicao={outro.posicao} jogador={{ usuarioId: outro.usuarioId, foto: outro.fotoAtualizadaEm }} />,
        }))}
      />
      <NumerosNaPartida jogoId={jogoId} jogador={atual} />
      <div className="avaliar__quem">
        <strong>{atual.nomeCompleto}</strong>
        <small>
          {rotuloDaPosicao(atual.posicao)}
          {atual.semConta && ' · sem conta'}
        </small>
      </div>
      <p className="avaliar__sigilo">
        <Cadeado />
        Dê uma nota: ela é secreta. {outros.length - semNota(outros, notas).length} de {outros.length} com nota.
      </p>
      <Estrelas rotulo={`Nota para ${atual.nome}`} valor={notas[atual.usuarioId] ?? 0} aoEscolher={aoEscolher} />
    </>
  )
}

/** Gols, assistências, defesas e desarmes dele nesta partida, da súmula. */
function NumerosNaPartida({ jogoId, jogador }: { jogoId: string; jogador: ParticipanteDaAvaliacao }) {
  const sumula = useEstatisticas(jogoId, true)
  if (sumula.isError)
    return (
      <p className="avaliar__sem-numeros" role="alert">
        Não deu para carregar os números da partida.
        <button type="button" className="link-da-tela" onClick={() => sumula.refetch()}>
          Tentar de novo
        </button>
      </p>
    )
  const linha = sumula.data?.find(({ usuarioId }) => usuarioId === jogador.usuarioId)
  return (
    <dl className="avaliar__numeros" aria-label={`Números de ${jogador.nome} na partida`} aria-busy={sumula.isPending}>
      {ESTATISTICAS.map(({ chave, titulo }) => (
        <div key={chave}>
          <dt>{titulo}</dt>
          <dd>
            <Icone nome={chave} />
            {sumula.isPending ? '–' : Number(linha?.[chave] ?? 0)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

const Cadeado = () => (
  <svg className="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13V11Zm6.5 4v2.5" />
  </svg>
)
