import { useNotificar } from '../componentes/notificacoes.ts'
import { useAgora } from '../componentes/useAgora.ts'
import { useAdicionarAoJogo, useNovoCodigoDoJogo, type Jogo } from './api.ts'
import ConvidarJogadores from './ConvidarJogadores.tsx'
import { avisoDeErro, avulsoSolto } from './detalhes.ts'
import LinkDeConvite from './LinkDeConvite.tsx'

/** Convidar no jogo: a busca por apelido e, no avulso solto antes do início, o link. */
export default function ConvidarNoJogo({ jogo }: { jogo: Jogo }) {
  const adicionar = useAdicionarAoJogo(jogo.id)
  const novoCodigo = useNovoCodigoDoJogo(jogo.id)
  const notificar = useNotificar()
  const agora = useAgora(jogo.inicio)
  const comLink = avulsoSolto(jogo) && Date.parse(jogo.inicio) > agora
  const gerarCodigoNovo = () =>
    novoCodigo.mutate(undefined, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Código novo gerado', mensagem: 'O link anterior deixou de valer.' }),
      onError: (erro) => notificar(avisoDeErro('Não deu para gerar o código', erro)),
    })

  return (
    <ConvidarJogadores destino="jogo" adicionar={adicionar} jaEstao={jogo.jogadores.map((jogador) => jogador.id)}>
      {comLink && jogo.codigoConvite ? (
        <>
          <LinkDeConvite codigo={jogo.codigoConvite} aoGerarNovo={gerarCodigoNovo} gerando={novoCodigo.isPending} />
          <p className="painel-lateral__ajuda">Com um código novo, o link anterior deixa de valer.</p>
        </>
      ) : (
        !avulsoSolto(jogo) && <p className="painel-lateral__ajuda">O link de convite do mensal fica na página do mensal.</p>
      )}
    </ConvidarJogadores>
  )
}
