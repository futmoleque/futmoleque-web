import { useState } from 'react'
import { Link } from 'react-router'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { BarraFixa, EstadoNaBarra } from '../componentes/TelaCheia.tsx'
import { useResponderPresenca, type Jogo, type MinhaPresenca } from './api.ts'
import { BotaoCompartilhar } from './Compartilhar.tsx'
import { avisoDeErro } from './detalhes.ts'
import { divulgacaoDoJogo, linkDoJogo } from './divulgacao.ts'
import type { Momento } from './momento.ts'
import { estadoDaPresenca, type RespostaDaPresenca } from './presenca.ts'

type Props = { jogo: Jogo; momento: Momento; verEstatisticas: () => void }

/** Barra fixa da Info: antes do jogo, a minha presença e Convidar (ou Compartilhar); depois, a ação ou o estado do momento. */
export default function BarraDaInfo({ jogo, momento, verEstatisticas }: Props) {
  switch (momento.tipo) {
    case 'convite':
    case 'antes':
      return (
        <BarraFixa>
          <MinhaPresencaNaBarra jogo={jogo} />
          {jogo.souAdministrador ? (
            <Link to={`/jogos/${jogo.id}/convidar`} className="botao botao--grande botao--dourado">
              Convidar
            </Link>
          ) : (
            <BotaoCompartilhar divulgacao={divulgacaoDoJogo(jogo)} link={linkDoJogo(jogo.id)} className="botao botao--grande botao--dourado">
              Compartilhar
            </BotaoCompartilhar>
          )}
        </BarraFixa>
      )
    case 'aoVivo':
      return (
        <BarraFixa>
          <button type="button" className="botao botao--grande botao--dourado" onClick={verEstatisticas}>
            {jogo.souAdministrador ? 'Marcar estatísticas' : 'Ver estatísticas'}
          </button>
        </BarraFixa>
      )
    case 'avaliar':
      return (
        <BarraFixa>
          <EstadoNaBarra>Falta a sua avaliação</EstadoNaBarra>
        </BarraFixa>
      )
    case 'aguardando':
      return (
        <BarraFixa>
          <EstadoNaBarra>Aguardando avaliações...</EstadoNaBarra>
        </BarraFixa>
      )
    case 'encerrada':
      return (
        <BarraFixa>
          <EstadoNaBarra>Aguardando o ranking...</EstadoNaBarra>
        </BarraFixa>
      )
    default:
      return null
  }
}

function MinhaPresencaNaBarra({ jogo }: { jogo: Jogo }) {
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

function rotuloDaPresenca(presenca: MinhaPresenca | null) {
  if (presenca?.posicaoNaEspera) return `Espera (${presenca.posicaoNaEspera}º)`
  if (presenca?.resposta === 'vou') return 'Dentro'
  if (presenca?.resposta === 'naoVou') return 'Fora'
  return 'Responder'
}

const OPCOES: { resposta: RespostaDaPresenca; titulo: string; texto: string }[] = [
  { resposta: 'vou', titulo: 'Dentro', texto: 'Vou jogar. Sem vaga, entro na lista de espera.' },
  { resposta: 'naoVou', titulo: 'Fora', texto: 'Não vou desta vez.' },
]

function EscolherPresenca({ jogo, aoFechar }: { jogo: Jogo; aoFechar: () => void }) {
  const responder = useResponderPresenca(jogo.id)
  const notificar = useNotificar()

  const escolher = (resposta: RespostaDaPresenca) =>
    responder.mutateAsync(resposta).then(aoFechar, (erro: Error) => notificar(avisoDeErro('Não deu para marcar a presença', erro)))

  return (
    <Folha titulo="Sua presença" aoFechar={aoFechar}>
      <p>{estadoDaPresenca(jogo.minhaPresenca).texto}.</p>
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
