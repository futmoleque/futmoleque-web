import { useNotificar } from '../componentes/notificacoes.ts'
import { useNovoCodigoDoJogo, type Jogo } from './api.ts'
import LinkDeConvite from './LinkDeConvite.tsx'
import { avisoDeErro } from './detalhes.ts'

type Props = { jogo: Jogo; codigo: string }

/** Link de convite do avulso solto (só o organizador vê): Compartilhar e Gerar código novo. */
export default function ConviteDoJogo({ jogo, codigo }: Props) {
  const novoCodigo = useNovoCodigoDoJogo(jogo.id)
  const notificar = useNotificar()
  const gerarCodigoNovo = () =>
    novoCodigo.mutate(undefined, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Código novo gerado', mensagem: 'O link anterior deixou de valer.' }),
      onError: (erro) => notificar(avisoDeErro('Não deu para gerar o código', erro)),
    })

  return (
    <section className="cartao convite-do-jogo" aria-labelledby="convite-do-jogo">
      <span className="eyebrow">Convite</span>
      <h2 id="convite-do-jogo">Chame a galera</h2>
      <LinkDeConvite codigo={codigo} aoGerarNovo={gerarCodigoNovo} gerando={novoCodigo.isPending} />
      <p className="convite-do-jogo__nota">Com um código novo, o link anterior deixa de valer.</p>
    </section>
  )
}
