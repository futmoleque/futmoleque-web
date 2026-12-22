import Chave from '../componentes/Chave.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type JogoResumo } from './api.ts'
import { avisoDeErro } from './detalhes.ts'
import { estadoDaPresenca, type RespostaDaPresenca } from './presenca.ts'

type Props = { jogo: Pick<JogoResumo, 'id' | 'minhaPresenca'>; lotacao?: string }

/** Minha presença, na página do jogo e no próximo jogo do mensal: o estado e a chave (ligada = vou). */
export default function ChaveDaMinhaPresenca({ jogo, lotacao }: Props) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()
  const estado = estadoDaPresenca(jogo.minhaPresenca)

  const responderCom = (resposta: RespostaDaPresenca) =>
    responder.mutate(resposta, { onError: (erro) => notificar(avisoDeErro('Não deu para marcar a presença', erro)) })

  return (
    <div className="minha-presenca" role="group" aria-label="Sua presença">
      <div className="minha-presenca__texto">
        <strong className={`presenca-no-jogo__estado presenca-no-jogo__estado--${estado.tom}`}>{estado.texto}</strong>
        {lotacao && <small className="presenca-no-jogo__lotacao">{lotacao}</small>}
      </div>
      <Chave ligada={estado.ligada} rotulo="Vou jogar" aoTrocar={(ligada) => responderCom(ligada ? 'vou' : 'naoVou')} ocupada={responder.isPending} />
      {estado.semResposta && (
        <button type="button" className="minha-presenca__recusar" disabled={responder.isPending} onClick={() => responderCom('naoVou')}>
          Avisar que não vou
        </button>
      )}
    </div>
  )
}
