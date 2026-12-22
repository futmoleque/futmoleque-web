/** Raios das cartas de melhor do mês e do ano: o clarão que gira atrás e os relâmpagos na borda. Só enfeite. */
export default function Relampagos() {
  return (
    <>
      <span className="cartinha__raios" aria-hidden="true" />
      <svg className="cartinha__relampagos" viewBox="0 0 140 183" aria-hidden="true">
        <g className="cartinha__relampagos-dourados">
          <path d="M112 30 121 21 118 16 132 3M121 21 134 22M121 44 131 40 128 33 139 27M20 142 11 151 14 157 2 169M11 151 1 149M24 158 19 168 24 172 17 181" />
        </g>
        <g className="cartinha__relampagos-azuis">
          <path d="M24 34 14 26 18 20 5 9M14 26 3 29M19 62 9 57 11 50 1 45M121 128 131 135 127 142 139 151M118 150 127 160 122 165 132 177M127 160 137 162" />
        </g>
      </svg>
    </>
  )
}
