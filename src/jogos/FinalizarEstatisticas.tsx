import { useState } from 'react'
import { FolhaDeConfirmacao } from '../componentes/Folha.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useFinalizarEstatisticas } from './api.ts'
import { mensagemDoErro } from './avaliacao.ts'

const ERROS = { 403: 'Só os admins finalizam as estatísticas.', 409: 'A votação já abriu: feche esta janela para ver.' }

/** Barra do admin depois do jogo: a folha confirma e a votação abre na hora. */
export default function FinalizarEstatisticas({ jogoId }: { jogoId: string }) {
  const [aberta, setAberta] = useState(false)
  const finalizar = useFinalizarEstatisticas(jogoId)
  const notificar = useNotificar()

  return (
    <>
      <button type="button" className="botao botao--grande botao--dourado" onClick={() => setAberta(true)}>
        Finalizar estatísticas
      </button>
      {aberta && (
        <FolhaDeConfirmacao
          titulo="Finalizar estatísticas"
          botao="Abrir a votação"
          executar={() => finalizar.mutateAsync(undefined)}
          mensagemDoErro={(erro) => mensagemDoErro(erro, ERROS)}
          aoConcluir={() => notificar({ tipo: 'sucesso', titulo: 'Votação aberta', mensagem: 'Os jogadores têm 24 horas para votar.' })}
          aoFechar={() => setAberta(false)}
        >
          <p>A votação abre agora e dura até 24 horas. Cada jogador confere os números dele e avalia os outros.</p>
          <p>Você segue corrigindo os números até publicar o ranking.</p>
        </FolhaDeConfirmacao>
      )}
    </>
  )
}
