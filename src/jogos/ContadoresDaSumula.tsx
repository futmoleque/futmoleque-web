import Contador from './Contador.tsx'
import { ESTATISTICAS, limitar, valoresDe, type ChaveDaEstatistica, type LinhaDaSumula, type Valores } from './sumula.ts'

type Props = { linha: LinhaDaSumula; lancar: (usuarioId: string, valores: Valores) => void }

/** Os quatro contadores de um jogador na súmula. */
export default function ContadoresDaSumula({ linha, lancar }: Props) {
  function mudar(chave: ChaveDaEstatistica, passo: number) {
    const valor = limitar(linha[chave] + passo)
    if (valor !== linha[chave]) lancar(linha.usuarioId, { ...valoresDe(linha), [chave]: valor })
  }

  return ESTATISTICAS.map(({ chave, titulo }) => (
    <Contador key={chave} titulo={titulo} rotulo={`${titulo} de ${linha.nome}`} valor={linha[chave]} aoMudar={(passo) => mudar(chave, passo)} />
  ))
}
