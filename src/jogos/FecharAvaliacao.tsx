import { useState } from 'react'
import { useNavigate } from 'react-router'
import { FolhaDeConfirmacao } from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEncerrarAvaliacao, usePublicarRanking } from './api.ts'
import { mensagemDoErro } from './avaliacao.ts'

const ERROS_DE_ENCERRAR = { 403: 'Só os admins encerram a avaliação.', 409: 'A avaliação não está aberta: ela já fechou ou o ranking já saiu.' }
const ERROS_DE_PUBLICAR = { 403: 'Só os admins publicam o ranking.', 409: 'O jogo ainda não terminou ou o ranking já saiu.' }

/** Faixa do admin com a avaliação aberta: explica a tabela e abre a folha para encerrar antes das 24 h. */
export function EncerrarAvaliacao({ jogoId }: { jogoId: string }) {
  const [aberta, setAberta] = useState(false)
  const encerrar = useEncerrarAvaliacao(jogoId)
  const notificar = useNotificar()

  return (
    <>
      <button type="button" className="faixa-de-acao" onClick={() => setAberta(true)}>
        <span>
          Toque no nome de um jogador para corrigir os números. <strong>Clique para encerrar o período de avaliações.</strong>
        </span>
        <Icone nome="avancar" />
      </button>
      {aberta && (
        <FolhaDeConfirmacao
          titulo="Encerrar avaliação"
          botao="Encerrar período de avaliação"
          perigo
          executar={() => encerrar.mutateAsync(undefined)}
          mensagemDoErro={(erro) => mensagemDoErro(erro, ERROS_DE_ENCERRAR)}
          aoConcluir={() => {
            setAberta(false)
            notificar({ tipo: 'sucesso', titulo: 'Avaliação encerrada', mensagem: 'Agora é só aprovar e publicar o ranking.' })
          }}
          aoFechar={() => setAberta(false)}
        >
          <p>Depois do jogo, os jogadores têm 24 horas para conferir as próprias estatísticas e avaliar os outros.</p>
          <p>No fim desse prazo a avaliação fecha e o ranking sai sozinho. Se preferir, encerre antes aqui.</p>
          <p>
            <strong>Quem ainda não avaliou não poderá mais avaliar. Você segue corrigindo os números até publicar o ranking.</strong>
          </p>
        </FolhaDeConfirmacao>
      )}
    </>
  )
}

/** Botão da barra do admin com a avaliação encerrada: a folha confirma e, publicado, abre os resultados. */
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
