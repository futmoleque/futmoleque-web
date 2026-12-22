import ContadoresDaSumula from './ContadoresDaSumula.tsx'
import { mensagemDaSumula, type LinhaDaSumula, type Valores } from './sumula.ts'

type Props = { linha: LinhaDaSumula; erro: Error | null; lancar: (usuarioId: string, valores: Valores) => void }

/** Com o jogo rolando, o jogador que não é admin marca só os próprios números; cada toque já grava. */
export default function MeusNumeros({ linha, erro, lancar }: Props) {
  return (
    <section className="meus-numeros" aria-label="Meus números">
      <h2>Meus números</h2>
      {erro && (
        <p className="aviso aviso--erro" role="alert">
          {mensagemDaSumula(erro)}
        </p>
      )}
      <div className="meus-numeros__contadores">
        <ContadoresDaSumula linha={linha} lancar={lancar} />
      </div>
    </section>
  )
}
