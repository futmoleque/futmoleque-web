import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type Jogo } from './api.ts'
import { avisoDeErro } from './detalhes.ts'
import { seloDaPresenca } from './formato.ts'

type Props = { jogo: Jogo; confirmados: number }

/** Selo da minha presença e os botões Vou / Não vou (o da resposta atual em dourado). */
export default function PresencaNoJogo({ jogo, confirmados }: Props) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()
  const resposta = jogo.minhaPresenca?.resposta
  const selo = seloDaPresenca(jogo.minhaPresenca, { confirmados, vagas: Number(jogo.dados.vagas) })

  const responderCom = (nova: 'vou' | 'naoVou') =>
    responder.mutate(nova, { onError: (erro) => notificar(avisoDeErro('Não deu para responder', erro)) })

  return (
    <div className="presenca-no-jogo">
      <span className="eyebrow">Sua presença</span>
      <span className={`selo selo--${selo.tom}`}>{selo.texto}</span>
      <div className="presenca-no-jogo__botoes">
        <BotaoDeResposta ativo={resposta === 'vou'} ocupado={responder.isPending} aoClicar={() => responderCom('vou')}>
          Vou
        </BotaoDeResposta>
        <BotaoDeResposta ativo={resposta === 'naoVou'} ocupado={responder.isPending} aoClicar={() => responderCom('naoVou')}>
          Não vou
        </BotaoDeResposta>
      </div>
    </div>
  )
}

type PropsDoBotao = { ativo: boolean; ocupado: boolean; aoClicar: () => void; children: string }

function BotaoDeResposta({ ativo, ocupado, aoClicar, children }: PropsDoBotao) {
  return (
    <button type="button" className={`botao ${ativo ? 'botao--dourado' : 'botao--contorno'}`} aria-pressed={ativo} disabled={ocupado} onClick={aoClicar}>
      {children}
    </button>
  )
}
