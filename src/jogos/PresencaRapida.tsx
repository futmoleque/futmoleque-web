import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type JogoResumo } from './api.ts'
import { estadoDaPresenca, type RespostaDaPresenca } from './presenca.ts'

/**
 * Presença direto no cartão do jogo: o meu estado e uma ação só ("Não vou mais" ou "Vou"; sem resposta, os dois).
 * Erros da API (jogo cancelado, já começou) viram notificação.
 */
export default function PresencaRapida({ jogo }: { jogo: JogoResumo }) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()
  const estado = estadoDaPresenca(jogo.minhaPresenca)

  function marcar(resposta: RespostaDaPresenca) {
    responder.mutate(resposta, {
      onError: (erro) => notificar({ tipo: 'erro', titulo: 'Não deu para marcar a presença', mensagem: erro.message }),
    })
  }

  return (
    <div className="presenca-rapida" role="group" aria-label="Sua presença">
      <strong className={`presenca-rapida__estado presenca-no-jogo__estado--${estado.tom}`}>{estado.texto}</strong>
      {estado.acoes.map((acao, indice) => (
        <button
          key={acao.resposta}
          type="button"
          className={indice === 0 && acao.resposta === 'vou' ? 'botao botao--pequeno' : 'botao botao--contorno botao--pequeno'}
          disabled={responder.isPending}
          onClick={() => marcar(acao.resposta)}
        >
          {acao.rotulo}
        </button>
      ))}
    </div>
  )
}
