import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useNovoCodigoDoJogo, type Jogo } from './api.ts'
import { compartilharLink, desistiuDeCompartilhar } from './compartilhar.ts'
import { avisoDeErro } from './detalhes.ts'

type Props = { jogo: Jogo; codigo: string }

/** Link de convite do avulso solto (só o organizador vê): Compartilhar e Gerar código novo. */
export default function ConviteDoJogo({ jogo, codigo }: Props) {
  const novoCodigo = useNovoCodigoDoJogo(jogo.id)
  const notificar = useNotificar()
  const link = `${window.location.origin}/convite/${codigo}`

  async function compartilhar() {
    try {
      if ((await compartilharLink(link, jogo.dados.nome)) === 'copiado')
        notificar({ tipo: 'sucesso', titulo: 'Link copiado', mensagem: 'Cole na conversa da galera.' })
    } catch (erro) {
      if (!desistiuDeCompartilhar(erro)) notificar({ tipo: 'erro', titulo: 'Não deu para copiar', mensagem: `Copie o link: ${link}` })
    }
  }

  const gerarCodigoNovo = () =>
    novoCodigo.mutate(undefined, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Código novo gerado', mensagem: 'O link anterior deixou de valer.' }),
      onError: (erro) => notificar(avisoDeErro('Não deu para gerar o código', erro)),
    })

  return (
    <section className="cartao convite-do-jogo" aria-labelledby="convite-do-jogo">
      <span className="eyebrow">Convite</span>
      <h2 id="convite-do-jogo">Chame a galera</h2>
      <strong className="convite-do-jogo__codigo">{codigo}</strong>
      <p className="convite-do-jogo__link">
        <Icone nome="link" className="icone icone--mini" />
        <span>{link}</span>
      </p>
      <button type="button" className="botao botao--dourado" onClick={compartilhar}>
        Compartilhar
      </button>
      <button type="button" className="botao botao--secundario botao--pequeno" disabled={novoCodigo.isPending} onClick={gerarCodigoNovo}>
        Gerar código novo
      </button>
      <p className="convite-do-jogo__nota">Com um código novo, o link anterior deixa de valer.</p>
    </section>
  )
}
