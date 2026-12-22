import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Capa from '../componentes/Capa.tsx'
import Icone from '../componentes/Icone.tsx'
import type { JogoResumo } from './api.ts'
import { falaDoCartao, type FalaDoCartao } from './falaDoCartao.ts'
import { dataEHora } from './formato.ts'
import { RelogioCompacto } from './RelogioDoJogo.tsx'
import { useMomentoDoJogo } from './useMomentoDoJogo.ts'
import { useRelogioDoJogo } from './useRelogioDoJogo.ts'

type PropsDaPelada = { nome: string; etiqueta?: string; quando: string; /** O que o cartão abre. */ para: string; children: ReactNode }

/** Cartão grande de uma pelada: a capa com o nome e, embaixo, o que fazer agora. Tocar fora do botão abre a pelada. */
export function CartaoDaPelada({ nome, etiqueta, quando, para, children }: PropsDaPelada) {
  return (
    <article className="cartao-do-jogo">
      <Capa className="cartao-do-jogo__capa">
        <Link to={para} className="cartao-do-jogo__abrir">
          {etiqueta && <span className="cartao-do-jogo__etiqueta">{etiqueta}</span>}
          <strong>{nome}</strong>
          <small>{quando}</small>
        </Link>
      </Capa>
      <div className="cartao-do-jogo__agora">{children}</div>
    </article>
  )
}

type Props = { jogo: JogoResumo; nome?: string; etiqueta?: string; para?: string }

/** O cartão de um jogo conforme o momento: relógio, frase e o botão da ação da vez. */
export default function CartaoDoJogo({ jogo, nome = jogo.nome, etiqueta, para = `/jogos/${jogo.id}` }: Props) {
  const fala = falaDoCartao(jogo, useMomentoDoJogo(jogo))
  return (
    <CartaoDaPelada nome={nome} etiqueta={etiqueta} quando={dataEHora(jogo.inicio)} para={para}>
      {fala.relogio ? <Relogio fala={fala} /> : <Cronometro jogo={jogo} />}
      <p className="cartao-do-jogo__frase">{fala.frase}</p>
      {fala.para ? (
        <Link to={fala.para} className="cartao-do-jogo__botao">
          {fala.botao}
        </Link>
      ) : (
        <span className="cartao-do-jogo__botao cartao-do-jogo__botao--apagado">{fala.botao}</span>
      )}
    </CartaoDaPelada>
  )
}

const Relogio = ({ fala }: { fala: FalaDoCartao }) => (
  <p className={fala.urgente ? 'cartao-do-jogo__relogio cartao-do-jogo__relogio--urgente' : 'cartao-do-jogo__relogio'}>
    <Icone nome={fala.icone ?? 'relogio'} className="icone icone--mini" />
    {fala.relogio}
  </p>
)

/** Só com o jogo rolando: anda a cada segundo. */
const Cronometro = ({ jogo }: { jogo: JogoResumo }) => <RelogioCompacto estado={useRelogioDoJogo(jogo)} />
