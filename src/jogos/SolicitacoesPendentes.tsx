import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderSolicitacao, useSolicitacoes, type Solicitacao } from './api.ts'
import { avisoDeErro, rotuloDaPosicao } from './detalhes.ts'

type RespostaDoAdmin = 'aceitar' | 'recusar'

const AVISOS: Record<RespostaDoAdmin, { titulo: string; fim: (nomeDaPelada: string) => string }> = {
  aceitar: { titulo: 'Solicitação aceita', fim: (pelada) => `entrou em ${pelada}.` },
  recusar: { titulo: 'Solicitação recusada', fim: (pelada) => `não entrou em ${pelada}.` },
}

/**
 * Pedidos para entrar nas peladas que eu administro (ou só nos de uma, com `peladaId`), com Aceitar e Recusar.
 * Sem pedido, não aparece. A primeira resposta vale: se outro admin respondeu antes, avisa e a lista é buscada de novo.
 */
export default function SolicitacoesPendentes({ peladaId }: { peladaId?: string }) {
  const { data = [] } = useSolicitacoes()
  const responder = useResponderSolicitacao()
  const notificar = useNotificar()
  const pendentes = peladaId ? data.filter((solicitacao) => solicitacao.peladaId === peladaId) : data

  if (!pendentes.length) return null

  const aoResponder = (solicitacao: Solicitacao, resposta: RespostaDoAdmin) =>
    responder.mutate(
      { id: solicitacao.id, resposta },
      {
        onSuccess: () =>
          notificar({ tipo: 'sucesso', titulo: AVISOS[resposta].titulo, mensagem: `${solicitacao.jogador} ${AVISOS[resposta].fim(solicitacao.nomeDaPelada)}` }),
        onError: (erro) => notificar(avisoDeErro('Não deu para responder', erro)),
      },
    )

  return (
    <section className="cartao solicitacoes" aria-labelledby="titulo-solicitacoes">
      <header className="solicitacoes__cabeca">
        <h2 id="titulo-solicitacoes">Querem entrar</h2>
        <span className="selo selo--dourado">{pendentes.length}</span>
      </header>
      <ul className="solicitacoes__itens">
        {pendentes.map((solicitacao) => (
          <li key={solicitacao.id} className="solicitacao">
            <span className="jogador-no-jogo__inicial" aria-hidden="true">
              {solicitacao.jogador.charAt(0)}
            </span>
            <div className="solicitacao__quem">
              <strong>{solicitacao.jogador}</strong>
              <small>
                {rotuloDaPosicao(solicitacao.posicao)}
                {!peladaId && ` · ${solicitacao.tipo === 'mensal' ? 'Mensal' : 'Avulso'} ${solicitacao.nomeDaPelada}`}
              </small>
            </div>
            <div className="solicitacao__acoes">
              <button
                type="button"
                className="botao botao--dourado botao--pequeno"
                aria-label={`Aceitar ${solicitacao.jogador}`}
                disabled={responder.isPending}
                onClick={() => aoResponder(solicitacao, 'aceitar')}
              >
                Aceitar
              </button>
              <button
                type="button"
                className="botao botao--secundario botao--pequeno"
                aria-label={`Recusar ${solicitacao.jogador}`}
                disabled={responder.isPending}
                onClick={() => aoResponder(solicitacao, 'recusar')}
              >
                Recusar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
