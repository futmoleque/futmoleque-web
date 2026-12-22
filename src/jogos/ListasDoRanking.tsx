import { useState, type ReactNode } from 'react'
import Abas, { PainelDaAba } from '../componentes/Abas.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'
import Avatar from './Avatar.tsx'
import NomeDoJogador from './NomeDoJogador.tsx'
import PodioDeCartas from './PodioDeCartas.tsx'
import { RANKINGS, tituloDoRanking, valorDoRanking, type ChaveDoRanking, type LinhaDoRanking, type Rankings } from './resultado.ts'

const ABAS = RANKINGS.map(({ chave, titulo }) => ({ id: chave, rotulo: titulo }))

type Props = {
  rankings: Rankings
  /** Só na aba Nota, logo depois do pódio. */
  depoisDoPodio?: ReactNode
  /** Só na aba Nota, embaixo da lista (no PC, embaixo do pódio). */
  soNaNota?: ReactNode
  /** Embaixo do pódio (no PC, na coluna dele). */
  children?: ReactNode
}

/** Uma aba por estatística, com o pódio em cartas inform e a lista completa. Serve à partida e ao mês e ao ano do mensal. */
export default function ListasDoRanking({ rankings, depoisDoPodio, soNaNota, children }: Props) {
  const [ativa, setAtiva] = useState<ChaveDoRanking>('nota')
  const linhas = rankings[ativa]

  return (
    <div className="listas-do-ranking">
      <Abas rotulo="Listas do ranking" prefixo="ranking" ativa={ativa} aoTrocar={setAtiva} abas={ABAS} />
      <div className="listas-do-ranking__corpo">
        <PainelDaAba prefixo="ranking" aba={ativa} className="listas-do-ranking__painel">
          <PodioDeCartas de={{ rankings, chave: ativa }} />
          {ativa === 'nota' && depoisDoPodio}
          {linhas.length ? <Lista linhas={linhas} chave={ativa} /> : <p className="listas-do-ranking__vazio">{ativa === 'nota' ? 'Ninguém recebeu nota.' : `Sem ${tituloDoRanking(ativa).toLowerCase()} para mostrar.`}</p>}
        </PainelDaAba>
        {ativa === 'nota' && soNaNota}
        {children}
      </div>
    </div>
  )
}

function Lista({ linhas, chave }: { linhas: LinhaDoRanking[]; chave: ChaveDoRanking }) {
  const eu = usePerfilLogado().id
  const titulo = tituloDoRanking(chave)
  return (
    <div className="lista-do-ranking">
      <p className="lista-do-ranking__cabeca" aria-hidden="true">
        <span>Jogador</span>
        <span>{titulo}</span>
      </p>
      <ol className="lista-do-ranking__linhas" aria-label={`Ranking por ${titulo.toLowerCase()}`}>
        {linhas.map((linha) => (
          <Linha key={linha.usuarioId} linha={linha} chave={chave} souEu={linha.usuarioId === eu} />
        ))}
      </ol>
    </div>
  )
}

function Linha({ linha, chave, souEu }: { linha: LinhaDoRanking; chave: ChaveDoRanking; souEu: boolean }) {
  return (
    <li className={souEu ? 'colocado colocado--eu' : 'colocado'} aria-current={souEu || undefined}>
      <span className="colocado__posicao">{Number(linha.posicao)}º</span>
      <Avatar usuarioId={linha.usuarioId} nome={linha.nome} foto={linha.fotoAtualizadaEm} posicao={linha.posicaoEmCampo} />
      <NomeDoJogador jogador={linha} papel={souEu ? 'Você' : undefined} />
      <strong className="colocado__valor">{valorDoRanking(chave, linha.valor)}</strong>
    </li>
  )
}
