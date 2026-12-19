import { useState } from 'react'
import { ErroDaApi } from '../api/cliente.ts'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEncerrarPartida } from './api.ts'

/** "Encerrar partida" (só admin, com o jogo em andamento), com confirmação antes: o jogo termina agora e a avaliação abre. */
export default function EncerrarPartida({ jogoId }: { jogoId: string }) {
  const [confirmando, setConfirmando] = useState(false)
  const encerrar = useEncerrarPartida(jogoId)
  const notificar = useNotificar()

  const confirmar = () =>
    encerrar.mutate(undefined, {
      onSuccess: () => {
        setConfirmando(false)
        notificar({ tipo: 'sucesso', titulo: 'Partida encerrada', mensagem: 'A avaliação abriu para os participantes.' })
      },
    })

  if (!confirmando)
    return (
      <button type="button" className="botao botao--secundario botao--pequeno encerrar-partida" onClick={() => setConfirmando(true)}>
        Encerrar partida
      </button>
    )

  return (
    <div className="aviso aviso--erro confirmar-cancelamento" role="group" aria-label="Confirmar fim da partida">
      <p>Encerrar a partida agora? O jogo termina neste momento e a avaliação abre por 24 h.</p>
      {encerrar.isError && <p role="alert">{mensagemDoErro(encerrar.error)}</p>}
      <div className="acoes-do-admin">
        <button type="button" className="botao botao--pequeno" disabled={encerrar.isPending} onClick={confirmar}>
          Sim, encerrar
        </button>
        <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => setConfirmando(false)}>
          Voltar
        </button>
      </div>
    </div>
  )
}

function mensagemDoErro(erro: Error) {
  if (!(erro instanceof ErroDaApi)) return 'A API está fora do ar. Tente de novo.'
  if (erro.status === 409) return 'A partida não está em andamento: ainda não começou ou já terminou.'
  if (erro.status === 403) return 'Só os admins encerram a partida.'
  if (erro.status === 501) return 'Encerrar partida ainda não funciona no servidor (em implementação).'
  return erro.message
}
