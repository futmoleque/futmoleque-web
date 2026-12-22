import { useState } from 'react'
import Icone from '../componentes/Icone.tsx'
import { compartilharLink, desistiuDeCompartilhar } from './compartilhar.ts'

type Props = {
  codigo: string
  /** Gera um código novo (o anterior deixa de valer). Sem ela, não mostra o botão. */
  aoGerarNovo?: () => void
  gerando?: boolean
}

/** Link de convite (`/convite/{codigo}`): compartilha pelo celular ou copia; o organizador pode trocar o código. */
export default function LinkDeConvite({ codigo, aoGerarNovo, gerando }: Props) {
  const [copiado, setCopiado] = useState(false)
  const link = `${window.location.origin}/convite/${codigo}`

  async function compartilhar() {
    try {
      const como = await compartilharLink(link, 'Convite FutMoleque')
      if (como === 'copiado') setCopiado(true)
      if (como === 'naoCopiado') window.prompt('Copie o link do convite:', link)
    } catch (erro) {
      if (!desistiuDeCompartilhar(erro)) window.prompt('Copie o link do convite:', link)
    }
  }

  return (
    <div className="link-de-convite">
      <div className="link-de-convite__codigo">
        <Icone nome="link" />
        <span>
          <small>Código</small>
          <b>{codigo}</b>
        </span>
        <code>{link}</code>
      </div>
      <div className="link-de-convite__acoes">
        <button type="button" className="botao botao--dourado" onClick={compartilhar}>
          {copiado ? 'Link copiado!' : 'Compartilhar link de convite'}
        </button>
        {aoGerarNovo && (
          <button type="button" className="botao botao--contorno botao--pequeno" onClick={aoGerarNovo} disabled={gerando} title="O código anterior deixa de valer">
            {gerando ? 'Gerando...' : 'Gerar código novo'}
          </button>
        )}
      </div>
    </div>
  )
}
