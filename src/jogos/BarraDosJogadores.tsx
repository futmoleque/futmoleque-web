import { Link } from 'react-router'
import { BarraFixa, EstadoNaBarra } from '../componentes/TelaCheia.tsx'
import { MINIMO_DE_TIMES } from './times.ts'

/** Barra da aba Jogadores do admin: Separar times, com pelo menos 2 confirmados. */
export default function BarraDosJogadores({ jogoId, confirmados }: { jogoId: string; confirmados: number }) {
  return (
    <BarraFixa>
      {confirmados >= MINIMO_DE_TIMES ? (
        <Link to={`/jogos/${jogoId}/times`} className="botao botao--grande botao--dourado">
          Separar times
        </Link>
      ) : (
        <EstadoNaBarra>Separar times: faltam confirmados</EstadoNaBarra>
      )}
    </BarraFixa>
  )
}
