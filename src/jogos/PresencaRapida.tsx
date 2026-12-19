import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type JogoResumo } from './api.ts'

/** Vou / Não vou direto no cartão do jogo (o ativo fica destacado). Erros da API (jogo cancelado, já começou) viram notificação. */
export default function PresencaRapida({ jogo }: { jogo: JogoResumo }) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()
  const atual = jogo.minhaPresenca?.resposta

  function marcar(resposta: 'vou' | 'naoVou') {
    responder.mutate(resposta, {
      onError: (erro) => notificar({ tipo: 'erro', titulo: 'Não deu para marcar a presença', mensagem: erro.message }),
    })
  }

  return (
    <div className="presenca-rapida" role="group" aria-label="Sua presença">
      <button type="button" className={atual === 'vou' ? 'botao botao--pequeno' : 'botao botao--contorno botao--pequeno'} aria-pressed={atual === 'vou'} disabled={responder.isPending} onClick={() => marcar('vou')}>
        Vou
      </button>
      <button type="button" className={atual === 'naoVou' ? 'botao botao--secundario botao--pequeno' : 'botao botao--contorno botao--pequeno'} aria-pressed={atual === 'naoVou'} disabled={responder.isPending} onClick={() => marcar('naoVou')}>
        Não vou
      </button>
    </div>
  )
}
