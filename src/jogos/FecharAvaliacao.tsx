import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FolhaDeConfirmacao } from '../componentes/Folha.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useFinalizarVotacao, usePublicarRanking } from './api.ts'
import { mensagemDoErro } from './avaliacao.ts'

const ERROS_DE_FINALIZAR = { 403: 'Só os admins finalizam a votação.', 409: 'Alguém ainda não votou ou a votação já fechou.' }
const ERROS_DE_PUBLICAR = { 403: 'Só os admins publicam o ranking.', 409: 'A votação ainda não fechou ou o ranking já saiu.' }

/** Barra do admin quando todos já votaram: a folha confirma e a votação fecha antes das 24 h. */
export function FinalizarVotacao({ jogoId }: { jogoId: string }) {
  const [aberta, setAberta] = useState(false)
  const finalizar = useFinalizarVotacao(jogoId)
  const notificar = useNotificar()

  return (
    <>
      <button type="button" className="botao botao--grande botao--dourado" onClick={() => setAberta(true)}>
        Finalizar votação
      </button>
      {aberta && (
        <FolhaDeConfirmacao
          titulo="Finalizar votação"
          botao="Finalizar agora"
          perigo
          executar={() => finalizar.mutateAsync(undefined)}
          mensagemDoErro={(erro) => mensagemDoErro(erro, ERROS_DE_FINALIZAR)}
          aoConcluir={() => notificar({ tipo: 'sucesso', titulo: 'Votação finalizada', mensagem: 'Agora é só aprovar e publicar o ranking.' })}
          aoFechar={() => setAberta(false)}
        >
          <p>Todos já votaram. Ao finalizar, ninguém mais muda as notas nem os próprios números.</p>
          <p>
            <strong>Você segue corrigindo os números até publicar o ranking.</strong>
          </p>
        </FolhaDeConfirmacao>
      )}
    </>
  )
}

/** Botão da barra do admin com a votação finalizada: a folha confirma e, publicado, abre os resultados. */
export function PublicarRanking({ jogoId }: { jogoId: string }) {
  const [aberta, setAberta] = useState(false)
  const publicar = usePublicarRanking(jogoId)
  const notificar = useNotificar()
  const navegar = useNavigate()

  return (
    <>
      <button type="button" className="botao botao--grande botao--dourado" onClick={() => setAberta(true)}>
        Aprovar e publicar ranking
      </button>
      {aberta && (
        <FolhaDeConfirmacao
          titulo="Aprovar estatísticas"
          botao="Publicar ranking"
          executar={() => publicar.mutateAsync(undefined)}
          mensagemDoErro={(erro) => mensagemDoErro(erro, ERROS_DE_PUBLICAR)}
          aoConcluir={() => {
            notificar({ tipo: 'sucesso', titulo: 'Ranking publicado', mensagem: 'Todos já podem ver os resultados.' })
            navegar(`/jogos/${jogoId}/resultados`)
          }}
          aoFechar={() => setAberta(false)}
        >
          <h3>Está tudo certo?</h3>
          <p>Ao aprovar, você concorda com os números registrados e o ranking aparece para todos.</p>
          <p>
            <strong>Depois de publicado, não dá mais para mudar as estatísticas.</strong>
          </p>
        </FolhaDeConfirmacao>
      )}
    </>
  )
}
