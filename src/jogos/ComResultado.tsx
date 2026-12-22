import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useResultado, type Jogo, type Resultado } from './api.ts'
import ComJogo from './ComJogo.tsx'
import EstadoDaLista from './EstadoDaLista.tsx'

/** Busca o jogo do endereço e o resultado dele; sem resultado (ainda não publicado, erro), uma tela com o X para o jogo. */
export default function ComResultado({ children }: { children: (jogo: Jogo, resultado: Resultado) => ReactNode }) {
  const { id = '' } = useParams()
  const resultado = useResultado(id)
  // Lidos aqui, e não dentro do ComJogo: é esta leitura que redesenha a tela quando o resultado chega.
  const { data, error } = resultado
  const naoSaiu = error instanceof ErroDaApi && error.status === 409
  return (
    <ComJogo id={id}>
      {(jogo) =>
        data ? (
          children(jogo, data)
        ) : (
          <TelaCheia titulo="Resultados">
            {naoSaiu ? (
              <AindaNaoSaiu jogoId={id} />
            ) : (
              <EstadoDaLista consulta={resultado} vazia={false} marca="bola" ajuda="">
                {null}
              </EstadoDaLista>
            )}
          </TelaCheia>
        )
      }
    </ComJogo>
  )
}

const AindaNaoSaiu = ({ jogoId }: { jogoId: string }) => (
  <section className="cartao cartao-de-aviso">
    <h2>O ranking ainda não saiu</h2>
    <p>Ele sai quando um admin publicar, ou sozinho 24 h depois do fim do jogo.</p>
    <Link to={`/jogos/${jogoId}`} className="botao">
      Ver o jogo
    </Link>
  </section>
)
