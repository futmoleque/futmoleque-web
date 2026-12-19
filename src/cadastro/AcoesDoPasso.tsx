import { Link } from 'react-router'

type Props = {
  /** Para onde o Voltar leva. Sem ele (passo 1 de quem ainda não tem perfil), só o botão de seguir, largo. */
  voltar?: string
  rotuloDoVoltar?: string
  enviando: boolean
  botao?: string
  /** Desabilita o botão enquanto falta algo obrigatório no passo. */
  bloqueado?: boolean
}

/** Rodapé dos passos: Voltar (ao passo anterior ou, no passo 1, ao perfil) e o botão que salva e segue. */
export default function AcoesDoPasso({ voltar, rotuloDoVoltar = 'Voltar', enviando, botao = 'Avançar', bloqueado = false }: Props) {
  return (
    <div className={voltar ? 'acoes-do-passo' : 'acoes-do-passo acoes-do-passo--so-avancar'}>
      {voltar && (
        <Link to={voltar} className="botao botao--secundario">
          {rotuloDoVoltar}
        </Link>
      )}
      <button type="submit" className="botao" disabled={enviando || bloqueado}>
        {enviando ? 'Salvando...' : botao}
      </button>
    </div>
  )
}
