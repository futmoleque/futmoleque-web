import type { Perfil } from '../api/cliente.ts'
import { SOMA_MAXIMA, textoDoBonus, TOTAL_MAXIMO, type ChaveDoAtributo } from '../cadastro/passos.ts'
import RadarDeAtributos from '../cadastro/RadarDeAtributos.tsx'
import { pontosDos } from './notas.ts'

/** Os atributos do jogador (radar e barras, com o bônus da posição principal). No perfil e no início, ao lado da cartinha. */
export default function PainelDeAtributos({ perfil }: { perfil: Perfil }) {
  const posicao = perfil.posicoes?.principal
  const atributos = pontosDos(perfil.atributos, posicao)
  const totais = Object.fromEntries(atributos.map(({ chave, total }) => [chave, total])) as Record<ChaveDoAtributo, number>
  const usados = atributos.reduce((soma, { pontos }) => soma + pontos, 0)
  return (
    <section className="cartao perfil__painel" aria-labelledby="titulo-seus-atributos">
      <div className="cartao__cabeca">
        <h2 id="titulo-seus-atributos">Seus atributos</h2>
        <span className="perfil__legenda">
          {usados} de {SOMA_MAXIMA} pontos distribuídos{textoDoBonus(posicao) && ` · bônus de ${posicao}: ${textoDoBonus(posicao)}`}
        </span>
      </div>
      <RadarDeAtributos valores={totais} />
      <ul className="perfil__barras">
        {atributos.map(({ chave, sigla, rotulo, pontos, bonus, total }) => (
          <li key={chave} title={rotulo}>
            <span>{sigla}</span>
            <b>
              {pontos}
              {bonus > 0 && <em>+{bonus}</em>}
            </b>
            <meter min={0} max={TOTAL_MAXIMO} value={total} aria-label={`${rotulo}: ${total} de ${TOTAL_MAXIMO}`} />
          </li>
        ))}
      </ul>
    </section>
  )
}
