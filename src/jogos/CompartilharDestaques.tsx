import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { compartilharTexto, desistiuDeCompartilhar } from './compartilhar.ts'

/** Os destaques em texto, pelo menu do aparelho ou copiados. */
export default function CompartilharDestaques({ titulo, texto }: { titulo: string; texto: string }) {
  const notificar = useNotificar()
  const avisarErro = () => notificar({ tipo: 'erro', titulo: 'Não deu para compartilhar', mensagem: 'Tente de novo em instantes.' })

  async function compartilhar() {
    try {
      const como = await compartilharTexto(titulo, texto)
      if (como === 'copiado') notificar({ tipo: 'sucesso', titulo: 'Destaques copiados', mensagem: 'Cole no grupo da pelada.' })
      if (como === 'naoCopiado') avisarErro()
    } catch (erro) {
      if (!desistiuDeCompartilhar(erro)) avisarErro()
    }
  }

  return (
    <button type="button" className="botao-de-icone" aria-label="Compartilhar destaques" onClick={compartilhar}>
      <Icone nome="compartilhar" />
    </button>
  )
}
