import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import type { JogadorNoJogo } from './api.ts'
import { nomeDoTime, SEM_TIME } from './times.ts'

type Props = {
  jogador: JogadorNoJogo
  atual: number | null
  quantidade: number
  aoEscolher: (numero: number | null) => void
  aoFechar: () => void
}

/** Folha com os times (e "Sem time"): um toque troca o jogador de lugar. */
export default function EscolhaDoTime({ jogador, atual, quantidade, aoEscolher, aoFechar }: Props) {
  const opcoes = [...Array.from({ length: quantidade }, (_, i) => i + 1), null]
  return (
    <Folha titulo={`Time de ${jogador.nome}`} aoFechar={aoFechar}>
      <ul className="escolha-do-time">
        {opcoes.map((numero) => (
          <li key={numero ?? 0}>
            <button type="button" className="linha-grande" aria-pressed={numero === atual} onClick={() => aoEscolher(numero)}>
              {numero === null ? SEM_TIME : nomeDoTime(numero)}
              {numero === atual && <Icone nome="visto" />}
            </button>
          </li>
        ))}
      </ul>
    </Folha>
  )
}
