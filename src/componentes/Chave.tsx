type Props = {
  ligada: boolean
  rotulo: string
  aoTrocar: (ligada: boolean) => void
  ocupada?: boolean
}

/** Chave liga e desliga (`role="switch"`): mostra o estado atual e troca no clique, no Espaço ou no Enter. */
export default function Chave({ ligada, rotulo, aoTrocar, ocupada = false }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligada}
      aria-label={rotulo}
      title={rotulo}
      className="chave"
      disabled={ocupada}
      onClick={() => aoTrocar(!ligada)}
    >
      <span className="chave__trilho" aria-hidden="true">
        <span className="chave__bolinha" />
      </span>
    </button>
  )
}
