import { useState } from 'react'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEncerrarAvaliacao, usePublicarRanking, type Avaliacao } from './api.ts'
import { fechaAs, mensagemDoErro } from './avaliacao.ts'

type Props = { jogoId: string; avaliacao: Avaliacao }

/**
 * Painel dos admins na aba Avaliação: quantos avaliaram e quem falta, "Encerrar avaliação" (só aberta) e
 * "Aprovar e publicar ranking" (a qualquer momento depois do fim), os dois com confirmação.
 */
export default function PainelDoAdminDaAvaliacao({ jogoId, avaliacao }: Props) {
  const encerrar = useEncerrarAvaliacao(jogoId)
  const publicar = usePublicarRanking(jogoId)
  const notificar = useNotificar()
  const total = avaliacao.participantes.length
  const feitas = Number(avaliacao.avaliacoes)
  const sozinho = avaliacao.terminaEm ? fechaAs(avaliacao.terminaEm) : null

  return (
    <section className="cartao painel-da-avaliacao" aria-labelledby="titulo-painel-da-avaliacao">
      <div className="painel-da-avaliacao__andamento">
        <span className="eyebrow">Admin</span>
        <h2 id="titulo-painel-da-avaliacao">Andamento</h2>
        <p className="painel-da-avaliacao__contagem">
          <strong>
            {feitas} de {total}
          </strong>{' '}
          participantes avaliaram
        </p>
        <span className="progresso-da-avaliacao__barra" aria-hidden="true">
          <span style={{ width: `${total ? (feitas / total) * 100 : 0}%` }} />
        </span>
        <div className="painel-da-avaliacao__faltam">
          <h3>Quem não avaliou</h3>
          {avaliacao.quemNaoAvaliou.length ? (
            <ul aria-label="Quem não avaliou">
              {avaliacao.quemNaoAvaliou.map((nome) => (
                <li key={nome}>{nome}</li>
              ))}
            </ul>
          ) : (
            <p>Todos avaliaram.</p>
          )}
        </div>
        <p className="painel-da-avaliacao__ajuda">
          Até publicar, você corrige as estatísticas na aba Estatísticas.
          {sozinho && ` Sem aprovação, o ranking sai sozinho às ${sozinho}, 24 h depois do fim.`}
        </p>
      </div>
      <div className="painel-da-avaliacao__acoes">
        {avaliacao.fase === 'aberta' && (
          <AcaoComConfirmacao
            rotulo="Encerrar avaliação"
            pergunta="Encerrar a avaliação agora? Ninguém mais manda notas nem estatísticas; os admins seguem corrigindo a súmula até publicar."
            confirmar="Sim, encerrar"
            acao={encerrar}
            erros={{ 403: 'Só os admins encerram a avaliação.', 409: 'A avaliação não está aberta: ela já fechou ou o ranking já saiu.' }}
            aoConcluir={() => notificar({ tipo: 'sucesso', titulo: 'Avaliação encerrada', mensagem: 'Agora é só aprovar e publicar o ranking.' })}
          />
        )}
        <AcaoComConfirmacao
          rotulo="Aprovar e publicar ranking"
          pergunta="Publicar o ranking agora? A avaliação fecha, estatísticas e notas travam e todos veem os resultados."
          confirmar="Sim, publicar"
          destaque
          acao={publicar}
          erros={{ 403: 'Só os admins publicam o ranking.', 409: 'O jogo ainda não terminou ou o ranking já saiu.' }}
          aoConcluir={() => notificar({ tipo: 'sucesso', titulo: 'Ranking publicado', mensagem: 'Os resultados já estão na aba Resultados.' })}
        />
      </div>
    </section>
  )
}

type Acao = { mutateAsync: (entrada: undefined) => Promise<unknown>; isPending: boolean; isError: boolean; error: Error | null }

type PropsDaAcao = {
  rotulo: string
  pergunta: string
  confirmar: string
  acao: Acao
  erros: { 403: string; 409: string }
  aoConcluir: () => void
  destaque?: boolean
}

/** Botão que pede confirmação no lugar antes de chamar a API; o erro aparece embaixo da pergunta. */
function AcaoComConfirmacao({ rotulo, pergunta, confirmar, acao, erros, aoConcluir, destaque = false }: PropsDaAcao) {
  const [confirmando, setConfirmando] = useState(false)

  if (!confirmando)
    return (
      <button type="button" className={destaque ? 'botao botao--dourado' : 'botao botao--secundario'} onClick={() => setConfirmando(true)}>
        {rotulo}
      </button>
    )

  // Pela promessa, e não pelo onSuccess do mutate: publicar troca a aba e tira o painel da tela, e o onSuccess
  // não roda depois disso. O erro já aparece embaixo da pergunta.
  const executar = () =>
    acao.mutateAsync(undefined).then(
      () => {
        setConfirmando(false)
        aoConcluir()
      },
      () => {},
    )

  return (
    // Em telas baixas o painel rola por dentro: a pergunta aparece inteira, com os botões.
    <div className="aviso aviso--erro confirmar-cancelamento" role="group" aria-label={`Confirmar: ${rotulo}`} ref={(caixa) => caixa?.scrollIntoView?.({ block: 'nearest' })}>
      <p>{pergunta}</p>
      {acao.isError && acao.error && <p role="alert">{mensagemDoErro(acao.error, erros)}</p>}
      <div className="acoes-do-admin">
        <button type="button" className="botao botao--pequeno" disabled={acao.isPending} onClick={executar}>
          {confirmar}
        </button>
        <button type="button" className="botao botao--secundario botao--pequeno" onClick={() => setConfirmando(false)}>
          Voltar
        </button>
      </div>
    </div>
  )
}
