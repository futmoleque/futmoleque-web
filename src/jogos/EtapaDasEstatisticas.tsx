import { useState } from 'react'
import { FolhaDeConfirmacao } from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNaoFui, type ParticipanteDaAvaliacao } from './api.ts'
import { ERROS_DO_ENVIO, mensagemDoErro } from './avaliacao.ts'
import CartaDaPartida from './CartaDaPartida.tsx'
import { ESTATISTICAS, limitar, MAXIMO, MINIMO, type Valores } from './sumula.ts'

type Props = {
  jogoId: string
  eu: ParticipanteDaAvaliacao
  valores: Valores
  aoMudar: (parte: Partial<Valores>) => void
  aoSairDaPartida: () => void
}

/** Etapa 2: a minha carta e os meus números na partida (já com o que está na súmula). */
export default function EtapaDasEstatisticas({ jogoId, eu, valores, aoMudar, aoSairDaPartida }: Props) {
  const [confirmando, setConfirmando] = useState(false)
  return (
    <>
      <CartaDaPartida nome={eu.nome} posicao={eu.posicao} jogador={{ usuarioId: eu.usuarioId, foto: eu.fotoAtualizadaEm }} />
      <button type="button" className="avaliar__nao-fui" aria-haspopup="dialog" onClick={() => setConfirmando(true)}>
        Não fui ao jogo
      </button>
      <div className="avaliar__meus-numeros">
        {ESTATISTICAS.map((estatistica) => (
          <MeuNumero key={estatistica.chave} estatistica={estatistica} valor={valores[estatistica.chave]} aoMudar={(valor) => aoMudar({ [estatistica.chave]: valor })} />
        ))}
      </div>
      <p className="avaliar__ajuda">Marque o que você fez em campo. Os números só são salvos no fim, depois de avaliar os outros jogadores.</p>
      {confirmando && <ConfirmarNaoFui jogoId={jogoId} aoConcluir={aoSairDaPartida} aoFechar={() => setConfirmando(false)} />}
    </>
  )
}

type PropsDoNumero = { estatistica: (typeof ESTATISTICAS)[number]; valor: number; aoMudar: (valor: number) => void }

/** Um contador em pé: + em cima, ícone e valor, rótulo e − embaixo. */
function MeuNumero({ estatistica: { chave, titulo, meus }, valor, aoMudar }: PropsDoNumero) {
  return (
    <div className="avaliar__meu-numero" role="group" aria-label={meus}>
      <button type="button" className="avaliar__passo" aria-label={`${meus}: mais 1`} disabled={valor >= MAXIMO} onClick={() => aoMudar(limitar(valor + 1))}>
        +
      </button>
      <span className="avaliar__valor">
        <Icone nome={chave} />
        <output aria-label={meus}>{valor}</output>
      </span>
      <span className="avaliar__rotulo">{titulo}</span>
      <button type="button" className="avaliar__passo" aria-label={`${meus}: menos 1`} disabled={valor <= MINIMO} onClick={() => aoMudar(limitar(valor - 1))}>
        −
      </button>
    </div>
  )
}

function ConfirmarNaoFui({ jogoId, aoConcluir, aoFechar }: { jogoId: string; aoConcluir: () => void; aoFechar: () => void }) {
  const naoFui = useNaoFui(jogoId)
  return (
    <FolhaDeConfirmacao
      titulo="Não fui ao jogo"
      botao="Confirmar que não fui"
      perigo
      executar={() => naoFui.mutateAsync(undefined)}
      mensagemDoErro={(erro) => mensagemDoErro(erro, ERROS_DO_ENVIO)}
      aoConcluir={aoConcluir}
      aoFechar={aoFechar}
    >
      <p>Você sai da lista de quem jogou e do ranking desta partida. As suas estatísticas e as notas que você deu e recebeu nela são apagadas.</p>
      <p>
        <strong>Não dá para desfazer.</strong>
      </p>
    </FolhaDeConfirmacao>
  )
}
