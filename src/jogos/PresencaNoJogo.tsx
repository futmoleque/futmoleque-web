import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type Jogo } from './api.ts'
import { avisoDeErro } from './detalhes.ts'
import { estadoDaPresenca, type RespostaDaPresenca } from './presenca.ts'

type Props = { jogo: Jogo; confirmados: number }

/** Selo com o meu estado, a lotação e a ação que muda o estado (regra em presenca.ts). */
export default function PresencaNoJogo({ jogo, confirmados }: Props) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()
  const estado = estadoDaPresenca(jogo.minhaPresenca)

  const responderCom = (nova: RespostaDaPresenca) => responder.mutate(nova, { onError: (erro) => notificar(avisoDeErro('Não deu para responder', erro)) })

  return (
    <div className="presenca-no-jogo">
      <span className="eyebrow">Sua presença</span>
      <strong className={`presenca-no-jogo__estado presenca-no-jogo__estado--${estado.tom}`}>{estado.texto}</strong>
      <small className="presenca-no-jogo__lotacao">
        {confirmados} de {jogo.dados.vagas} vagas preenchidas
      </small>
      <div className="presenca-no-jogo__botoes">
        {estado.acoes.map((acao, indice) => (
          <button
            key={acao.resposta}
            type="button"
            className={indice === 0 && acao.resposta === 'vou' ? 'botao botao--dourado' : 'botao botao--contorno'}
            disabled={responder.isPending}
            onClick={() => responderCom(acao.resposta)}
          >
            {acao.rotulo}
          </button>
        ))}
      </div>
    </div>
  )
}
