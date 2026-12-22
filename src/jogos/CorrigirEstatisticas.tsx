import Folha from '../componentes/Folha.tsx'
import ContadoresDaSumula from './ContadoresDaSumula.tsx'
import { mensagemDaSumula, type LinhaDaSumula, type Valores } from './sumula.ts'

type Props = {
  linha: LinhaDaSumula
  erro: Error | null
  lancar: (usuarioId: string, valores: Valores) => void
  aoFechar: () => void
}

/** Folha para corrigir os números de um jogador depois do jogo (o admin, de qualquer um; o jogador, os dele); cada toque já grava. */
export default function CorrigirEstatisticas({ linha, erro, lancar, aoFechar }: Props) {
  return (
    <Folha titulo={linha.nome} aoFechar={aoFechar}>
      <p>Cada toque já fica salvo.</p>
      {erro && (
        <p className="aviso aviso--erro" role="alert">
          {mensagemDaSumula(erro)}
        </p>
      )}
      <div className="corrigir-estatisticas">
        <ContadoresDaSumula linha={linha} lancar={lancar} />
      </div>
      <button type="button" className="botao botao--grande botao--dourado" onClick={aoFechar}>
        Pronto
      </button>
    </Folha>
  )
}
