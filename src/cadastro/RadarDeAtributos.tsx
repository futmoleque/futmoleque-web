import { ATRIBUTOS, TOTAL_MAXIMO, type ChaveDoAtributo } from './passos.ts'

const CENTRO = { x: 120, y: 92 }
const RAIO = 60
const RAIO_DO_ROTULO = 80

const PASSO_DO_ANGULO = 360 / ATRIBUTOS.length

/** Ponto do eixo do atributo (0 = Velocidade, no alto; segue no sentido do relógio) a uma fração do raio. */
function ponto(indice: number, fracao: number) {
  const angulo = ((-90 + indice * PASSO_DO_ANGULO) * Math.PI) / 180
  return { x: CENTRO.x + Math.cos(angulo) * RAIO * fracao, y: CENTRO.y + Math.sin(angulo) * RAIO * fracao }
}

const pontos = (fracoes: number[]) => fracoes.map((fracao, indice) => ponto(indice, fracao)).map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** Anéis de 1 a 5 pontos, do maior (o fundo) para o menor, para o fundo não cobrir os de dentro. */
const NIVEIS = Array.from({ length: TOTAL_MAXIMO }, (_, nivel) => (TOTAL_MAXIMO - nivel) / TOTAL_MAXIMO)

/** Radar dos 7 atributos (como o da carta do jogador), já com o bônus da posição (0 a 7): muda na hora com os pontos. */
export default function RadarDeAtributos({ valores }: { valores: Record<ChaveDoAtributo, number> }) {
  const descricao = ATRIBUTOS.map(({ chave, rotulo }) => `${rotulo} ${valores[chave]}`).join(', ')
  return (
    <svg className="radar" viewBox="0 0 240 184" role="img" aria-label={`Radar dos atributos: ${descricao}`}>
      {NIVEIS.map((nivel) => (
        <polygon key={nivel} className={nivel === 1 ? 'radar__borda' : 'radar__nivel'} points={pontos(ATRIBUTOS.map(() => nivel))} />
      ))}
      {ATRIBUTOS.map(({ chave }, indice) => {
        const fim = ponto(indice, 1)
        return <line key={chave} className="radar__eixo" x1={CENTRO.x} y1={CENTRO.y} x2={fim.x} y2={fim.y} />
      })}
      <polygon className="radar__valores" points={pontos(ATRIBUTOS.map(({ chave }) => valores[chave] / TOTAL_MAXIMO))} />
      {ATRIBUTOS.map(({ chave, sigla }, indice) => {
        const { x, y } = ponto(indice, RAIO_DO_ROTULO / RAIO)
        const ancora = Math.abs(x - CENTRO.x) < 8 ? 'middle' : x > CENTRO.x ? 'start' : 'end'
        return (
          <text key={chave} className="radar__rotulo" x={x} y={y} textAnchor={ancora} dominantBaseline="middle">
            {sigla} <tspan className="radar__valor">{valores[chave]}</tspan>
          </text>
        )
      })}
    </svg>
  )
}
