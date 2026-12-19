import { useState } from 'react'
import { Link } from 'react-router'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useCancelarJogo, type Jogo } from './api.ts'
import { avisoDeErro } from './detalhes.ts'

/** Editar e Cancelar jogo (com confirmação antes), só para os admins (organizador ou escolhidos), antes do início. */
export default function AcoesDoAdmin({ jogo }: { jogo: Jogo }) {
  const [confirmando, setConfirmando] = useState(false)
  const cancelar = useCancelarJogo(jogo.id)
  const notificar = useNotificar()

  const confirmar = () =>
    cancelar.mutate(undefined, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Jogo cancelado', mensagem: 'Os jogadores já veem o jogo como cancelado.' }),
      onError: (erro) => notificar(avisoDeErro('Não deu para cancelar', erro)),
      onSettled: () => setConfirmando(false),
    })

  if (confirmando)
    return (
      <div className="aviso aviso--erro confirmar-cancelamento" role="group" aria-label="Confirmar cancelamento">
        <p>Cancelar este jogo? Ele sai das próximas peladas de todos e não dá para desfazer.</p>
        <div className="acoes-do-admin">
          <button type="button" className="botao botao--pequeno" disabled={cancelar.isPending} onClick={confirmar}>
            Sim, cancelar
          </button>
          <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => setConfirmando(false)}>
            Voltar
          </button>
        </div>
      </div>
    )

  return (
    <div className="acoes-do-admin">
      <Link to={`/jogos/${jogo.id}/editar`} className="botao botao--contorno botao--pequeno">
        Editar
      </Link>
      <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => setConfirmando(true)}>
        Cancelar jogo
      </button>
    </div>
  )
}
