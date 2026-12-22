import { Link } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'

type Props = { oQue: 'Jogo' | 'Mensal'; erro: Error; tentarDeNovo: () => void }

/** Cartão de quando o jogo ou o mensal não abre: não existe para mim (404) ou a API falhou. */
export default function Indisponivel({ oQue, erro, tentarDeNovo }: Props) {
  const naoEncontrado = erro instanceof ErroDaApi && erro.status === 404
  return (
    <section className="cartao cartao-de-aviso" role="alert">
      <h2>{naoEncontrado ? `${oQue} não encontrado` : 'Não deu para abrir'}</h2>
      <p>{naoEncontrado ? `${oQue} não encontrado ou você não participa dele.` : `Não deu para carregar o ${oQue.toLowerCase()} agora. Tente de novo em instantes.`}</p>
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
