import { useState } from 'react'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useResponderPresenca, type JogoResumo } from './api.ts'
import { avisoDeErro } from './detalhes.ts'
import { rotuloDaPresenca, textoDaPresenca, type RespostaDaPresenca } from './presenca.ts'

type JogoDaPresenca = Pick<JogoResumo, 'id' | 'minhaPresenca'>

/** Botão com a minha presença (na barra da Info e no próximo jogo do mensal): abre a folha Dentro ou Fora. */
export default function MinhaPresenca({ jogo }: { jogo: JogoDaPresenca }) {
  const [escolhendo, setEscolhendo] = useState(false)
  const rotulo = rotuloDaPresenca(jogo.minhaPresenca)
  return (
    <>
      <button type="button" className="botao botao--grande botao--contorno-dourado" aria-label={`Sua presença: ${rotulo}`} aria-haspopup="dialog" onClick={() => setEscolhendo(true)}>
        {rotulo}
        <Icone nome="avancar" className="icone icone--mini icone--para-baixo" />
      </button>
      {escolhendo && <EscolherPresenca jogo={jogo} aoFechar={() => setEscolhendo(false)} />}
    </>
  )
}

const OPCOES: { resposta: RespostaDaPresenca; titulo: string; texto: string }[] = [
  { resposta: 'vou', titulo: 'Dentro', texto: 'Vou jogar. Sem vaga, entro na lista de espera.' },
  { resposta: 'naoVou', titulo: 'Fora', texto: 'Não vou desta vez.' },
]

function EscolherPresenca({ jogo, aoFechar }: { jogo: JogoDaPresenca; aoFechar: () => void }) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()

  const escolher = (resposta: RespostaDaPresenca) =>
    responder.mutateAsync(resposta).then(aoFechar, (erro: Error) => notificar(avisoDeErro('Não deu para marcar a presença', erro)))

  return (
    <Folha titulo="Sua presença" aoFechar={aoFechar}>
      <p>{textoDaPresenca(jogo.minhaPresenca)}.</p>
      <div className="escolha-da-presenca">
        {OPCOES.map(({ resposta, titulo, texto }) => (
          <button
            key={resposta}
            type="button"
            className="escolha-da-presenca__opcao"
            aria-pressed={jogo.minhaPresenca?.resposta === resposta}
            disabled={responder.isPending}
            onClick={() => escolher(resposta)}
          >
            <span>
              <strong>{titulo}</strong>
              <small>{texto}</small>
            </span>
            <Icone nome="visto" />
          </button>
        ))}
      </div>
    </Folha>
  )
}
