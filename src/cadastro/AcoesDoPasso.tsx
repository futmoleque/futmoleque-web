import { Link } from 'react-router'

/** Rodapé dos passos 2 e 3: Voltar ao passo anterior e o botão que salva e segue. */
export default function AcoesDoPasso({ voltar, enviando, botao = 'Avançar' }: { voltar: string; enviando: boolean; botao?: string }) {
  return (
    <div className="acoes-do-passo">
      <Link to={voltar} className="botao botao--secundario">
        Voltar
      </Link>
      <button type="submit" className="botao" disabled={enviando}>
        {enviando ? 'Salvando...' : botao}
      </button>
    </div>
  )
}
