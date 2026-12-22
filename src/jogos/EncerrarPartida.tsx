import { useState } from 'react'
import { ErroDaApi } from '../api/cliente.ts'
import { FolhaDeConfirmacao } from '../componentes/Folha.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEncerrarPartida } from './api.ts'

/** "Encerrar partida" (só admin, com o jogo em andamento): a folha confirma, o jogo termina agora e a avaliação abre. */
export default function EncerrarPartida({ jogoId }: { jogoId: string }) {
  const [aberta, setAberta] = useState(false)
  const encerrar = useEncerrarPartida(jogoId)
  const notificar = useNotificar()

  return (
    <>
      <button type="button" className="botao botao--grande botao--dourado" onClick={() => setAberta(true)}>
        Encerrar partida
      </button>
      {aberta && (
        <FolhaDeConfirmacao
          titulo="Encerrar partida"
          botao="Encerrar agora"
          perigo
          executar={() => encerrar.mutateAsync()}
          mensagemDoErro={mensagemDoErro}
          aoConcluir={() => notificar({ tipo: 'sucesso', titulo: 'Partida encerrada', mensagem: 'A avaliação abriu para os participantes.' })}
          aoFechar={() => setAberta(false)}
        >
          <p>O jogo termina neste momento e a avaliação abre por 24 horas. Os números da súmula ficam guardados.</p>
        </FolhaDeConfirmacao>
      )}
    </>
  )
}

function mensagemDoErro(erro: Error) {
  if (!(erro instanceof ErroDaApi)) return 'A API está fora do ar. Tente de novo.'
  if (erro.status === 409) return 'A partida não está em andamento: ainda não começou ou já terminou.'
  if (erro.status === 403) return 'Só os admins encerram a partida.'
  return erro.message
}
