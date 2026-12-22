/**
 * Contorno das cartas (no modelo enviado em 19/12/2026): topo em arco suave que desce em curva côncava até os
 * ombros arredondados, laterais retas e a base com cantos redondos que desce até a ponta, também arredondada.
 * Em unidades da caixa (0 a 1), para servir em qualquer tamanho.
 */
const CONTORNO =
  'M0.5,0 C0.66,0 0.77,0.01 0.84,0.034 C0.89,0.078 0.93,0.094 0.972,0.098 Q1,0.102 1,0.135 ' +
  'L1,0.8 C1,0.852 0.975,0.872 0.92,0.89 L0.585,0.982 Q0.5,1.006 0.415,0.982 L0.08,0.89 C0.025,0.872 0,0.852 0,0.8 ' +
  'L0,0.135 Q0,0.102 0.028,0.098 C0.07,0.094 0.11,0.078 0.16,0.034 C0.23,0.01 0.34,0 0.5,0 Z'

/** O recorte em SVG que as cartas usam no clip-path (`url(#id)`). */
export default function Contorno({ id }: { id: string }) {
  return (
    <svg className="cartinha__contorno" aria-hidden="true">
      <clipPath id={id} clipPathUnits="objectBoundingBox">
        <path d={CONTORNO} />
      </clipPath>
    </svg>
  )
}
