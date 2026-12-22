import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import Icone from '../componentes/Icone.tsx'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useComAtraso } from '../componentes/useComAtraso.ts'
import { BUSCA_MINIMA, useBuscarJogadores, type Convite, type JogadorEncontrado } from './api.ts'
import Apelido from './Apelido.tsx'
import Avatar from './Avatar.tsx'
import { avisoDeErro } from './detalhes.ts'

/** Quantos a API aceita de uma vez. */
const MAXIMO_DE_ESCOLHIDOS = 20

type Props = {
  titulo: string
  /** O que acontece com quem for convidado. */
  ajuda: string
  convidar: UseMutationResult<unknown, Error, Convite>
  /** Quem já está não pode ser escolhido. */
  jaEstao: string[]
  aoConcluir: (quantos: number) => void
  /** Em cima da busca: outro jeito de pôr alguém (no jogo, quem não está no app). */
  outroJeito?: ReactNode
  /** O link de convite, quando houver. */
  children?: ReactNode
}

/** Tela Convidar (só admin): o link, a busca por nome ou apelido e os escolhidos, que vão todos de uma vez. */
export default function ConvidarJogadores({ titulo, ajuda, convidar, jaEstao, aoConcluir, outroJeito, children }: Props) {
  const [termo, setTermo] = useState('')
  const [escolhidos, setEscolhidos] = useState<JogadorEncontrado[]>([])
  const quantos = escolhidos.length
  const tirar = (usuarioId: string) => setEscolhidos((atuais) => atuais.filter((jogador) => jogador.usuarioId !== usuarioId))
  const alternar = (jogador: JogadorEncontrado) =>
    escolhidos.some(({ usuarioId }) => usuarioId === jogador.usuarioId) ? tirar(jogador.usuarioId) : setEscolhidos([...escolhidos, jogador])

  // Em erro, quem já entrou sai dos escolhidos e os outros ficam para tentar de novo.
  const enviar = () =>
    convidar.mutateAsync({ usuarioIds: escolhidos.map(({ usuarioId }) => usuarioId), aoEntrar: tirar }).then(
      () => aoConcluir(quantos),
      () => {},
    )

  return (
    <TelaCheia
      titulo={titulo}
      barra={
        <button type="button" className="botao botao--grande botao--dourado" disabled={!quantos || convidar.isPending} onClick={enviar}>
          {rotuloDoBotao(quantos, convidar.isPending)}
        </button>
      }
    >
      {children}
      {outroJeito && <div className="convidar-outro-jeito">{outroJeito}</div>}
      <div className="busca-de-jogadores">
        {quantos > 0 && <Escolhidos jogadores={escolhidos} aoTirar={tirar} />}
        <label className="campo busca-de-jogadores__campo">
          <span className="visualmente-oculto">Buscar por apelido ou nome</span>
          <Icone nome="busca" />
          <input type="search" value={termo} onChange={(evento) => setTermo(evento.target.value)} placeholder="Apelido ou nome" autoComplete="off" />
        </label>
      </div>
      {convidar.isError && (
        <p className="aviso aviso--erro" role="alert">
          {avisoDeErro('', convidar.error).mensagem}
        </p>
      )}
      <Resultados termo={termo} ajuda={ajuda} escolhidos={escolhidos} jaEstao={jaEstao} aoAlternar={alternar} />
    </TelaCheia>
  )
}

function rotuloDoBotao(quantos: number, enviando: boolean) {
  if (enviando) return 'Convidando...'
  if (!quantos) return 'Convidar jogadores'
  return quantos === 1 ? 'Convidar 1 jogador' : `Convidar ${quantos} jogadores`
}

function Escolhidos({ jogadores, aoTirar }: { jogadores: JogadorEncontrado[]; aoTirar: (usuarioId: string) => void }) {
  return (
    <ul className="escolhidos" aria-label="Escolhidos">
      {jogadores.map(({ usuarioId, nome }) => (
        <li key={usuarioId}>
          <button type="button" className="escolhidos__ficha" aria-label={`Tirar ${nome}`} onClick={() => aoTirar(usuarioId)}>
            <Avatar usuarioId={usuarioId} nome={nome} />
            <span className="escolhidos__x">
              <Icone nome="fechar" />
            </span>
            <small>
              <Apelido nome={nome} />
            </small>
          </button>
        </li>
      ))}
    </ul>
  )
}

type PropsDosResultados = {
  termo: string
  ajuda: string
  escolhidos: JogadorEncontrado[]
  jaEstao: string[]
  aoAlternar: (jogador: JogadorEncontrado) => void
}

function Resultados({ termo, ajuda, escolhidos, jaEstao, aoAlternar }: PropsDosResultados) {
  const busca = useBuscarJogadores(useComAtraso(termo, 300))
  if (termo.trim().length < BUSCA_MINIMA) return <Recado titulo="Chame a galera">Busque quem já está no FutMoleque, a partir de 3 letras. {ajuda}</Recado>
  if (busca.isError) return <Recado titulo="Não deu para buscar">Tente de novo em instantes.</Recado>
  if (!busca.data) return <Recado titulo="Buscando...">Só um instante.</Recado>
  if (!busca.data.length) return <Recado titulo="Ninguém por aqui...">Não achamos ninguém com esse nome ou apelido.</Recado>

  const cheio = escolhidos.length >= MAXIMO_DE_ESCOLHIDOS
  return (
    <>
      {cheio && <p className="recado-da-busca">Você já escolheu {MAXIMO_DE_ESCOLHIDOS}, o máximo de uma vez.</p>}
      <ul className="jogadores-achados" aria-label="Resultados da busca">
        {busca.data.map((jogador) => {
          const jaEsta = jaEstao.includes(jogador.usuarioId)
          const escolhido = escolhidos.some(({ usuarioId }) => usuarioId === jogador.usuarioId)
          return (
            <li key={jogador.usuarioId}>
              <label className="jogador-achado">
                <Avatar usuarioId={jogador.usuarioId} nome={jogador.nome} posicao={jogador.posicao} />
                <span className="nome-do-jogador">
                  <strong>{jogador.nome}</strong>
                  <small>{jogador.nomeCompleto}</small>
                </span>
                {jaEsta && <small className="jogador-achado__ja-esta">Já está</small>}
                <input type="checkbox" className="visualmente-oculto" checked={escolhido} disabled={jaEsta || (cheio && !escolhido)} onChange={() => aoAlternar(jogador)} />
                <span className="jogador-achado__marca" aria-hidden="true">
                  <Icone nome="visto" />
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </>
  )
}

const Recado = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <p className="recado-da-busca" role="status">
    <strong>{titulo}</strong>
    <span>{children}</span>
  </p>
)
