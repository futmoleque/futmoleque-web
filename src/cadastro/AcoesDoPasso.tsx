import { Link } from 'react-router'

type Props = {
  voltar: string
  enviando: boolean
  botao?: string
  /** Desabilita o botão enquanto falta algo obrigatório no passo. */
  bloqueado?: boolean
}

/** Rodapé dos passos 2 e 3: Voltar ao passo anterior e o botão que salva e segue. */
export default function AcoesDoPasso({ voltar, enviando, botao = 'Avançar', bloqueado = false }: Props) {
  return (
    <div className="acoes-do-passo">
      <Link to={voltar} className="botao botao--secundario">
        Voltar
      </Link>
      <button type="submit" className="botao" disabled={enviando || bloqueado}>
        {enviando ? 'Salvando...' : botao}
      </button>
    </div>
  )
}
