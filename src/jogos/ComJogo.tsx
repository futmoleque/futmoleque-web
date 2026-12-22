import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useJogo, type Jogo } from './api.ts'

/** Busca o jogo para uma tela dele; enquanto carrega ou se não der, uma tela com o X para sair. */
export default function ComJogo({ id, children }: { id: string; children: (jogo: Jogo) => ReactNode }) {
  const jogo = useJogo(id)
  if (jogo.data) return children(jogo.data)
  return (
    <TelaCheia titulo="Jogo">
      {jogo.isError ? <JogoIndisponivel erro={jogo.error} tentarDeNovo={() => jogo.refetch()} /> : <p className="carregando">Carregando...</p>}
    </TelaCheia>
  )
}

function JogoIndisponivel({ erro, tentarDeNovo }: { erro: Error; tentarDeNovo: () => void }) {
  const naoEncontrado = erro instanceof ErroDaApi && erro.status === 404
  return (
    <section className="cartao cartao-de-aviso" role="alert">
      <h2>{naoEncontrado ? 'Jogo não encontrado' : 'Não deu para abrir'}</h2>
      <p>{naoEncontrado ? 'Jogo não encontrado ou você não participa dele.' : 'Não deu para carregar o jogo agora. Tente de novo em instantes.'}</p>
      <div className="cartao-de-aviso__acoes">
        {!naoEncontrado && (
          <button type="button" className="botao botao--secundario" onClick={tentarDeNovo}>
            Tentar de novo
          </button>
        )}
        <Link to="/" className="botao">
          Voltar ao início
        </Link>
      </div>
    </section>
  )
}
