import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type Jogo, type MinhaPresenca } from './api.ts'
import { avisoDeErro } from './detalhes.ts'

type Props = { jogo: Jogo; confirmados: number }

type Resposta = 'vou' | 'naoVou'

type Estado = { texto: string; tom: 'verde' | 'ambar' | 'escuro' | 'azul'; acoes: { resposta: Resposta; rotulo: string }[] }

/**
 * Minha presença pelo estado atual, com uma ação só: dentro ou na espera, "Não vou mais"; fora, "Vou".
 * Quem ainda não respondeu escolhe entre Vou e Não vou. Nunca aparece o botão do estado em que já estou.
 */
function estadoDaPresenca(presenca: MinhaPresenca | null): Estado {
  if (presenca?.posicaoNaEspera) return { texto: `Você está na espera (${presenca.posicaoNaEspera}º)`, tom: 'ambar', acoes: [{ resposta: 'naoVou', rotulo: 'Não vou mais' }] }
  if (presenca?.resposta === 'vou') return { texto: 'Você está dentro', tom: 'verde', acoes: [{ resposta: 'naoVou', rotulo: 'Não vou mais' }] }
  if (presenca?.resposta === 'naoVou') return { texto: 'Você não vai', tom: 'escuro', acoes: [{ resposta: 'vou', rotulo: 'Vou' }] }
  return {
    texto: 'Você ainda não respondeu',
    tom: 'azul',
    acoes: [
      { resposta: 'vou', rotulo: 'Vou' },
      { resposta: 'naoVou', rotulo: 'Não vou' },
    ],
  }
}

/** Selo com o meu estado, a lotação e a ação que muda o estado. */
export default function PresencaNoJogo({ jogo, confirmados }: Props) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()
  const estado = estadoDaPresenca(jogo.minhaPresenca)

  const responderCom = (nova: Resposta) => responder.mutate(nova, { onError: (erro) => notificar(avisoDeErro('Não deu para responder', erro)) })

  return (
    <div className="presenca-no-jogo">
      <span className="eyebrow">Sua presença</span>
      <strong className={`presenca-no-jogo__estado presenca-no-jogo__estado--${estado.tom}`}>
        {estado.texto}
      </strong>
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
