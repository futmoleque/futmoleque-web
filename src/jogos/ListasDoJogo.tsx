import { useNotificar } from '../componentes/notificacoes.ts'
import { useAdminsDoJogo, useAjustarPresenca, useRemoverDoJogo, type JogadorNoJogo, type Jogo } from './api.ts'
import { adminsEscolhidos, avisoDeErro, avulsoSolto, separarJogadores } from './detalhes.ts'
import InserirSemConta from './InserirSemConta.tsx'
import LinhaDoJogador from './LinhaDoJogador.tsx'
import type { AcaoDoMenu } from './MenuDaLinha.tsx'
import PorTime from './PorTime.tsx'

type Props = { jogo: Jogo; podeGerir: boolean }

/**
 * Dentro (por time, depois de separados), Lista de espera, Fora e Convidados (sem resposta). Para admin, até o fim do jogo, cada linha tem a chave da
 * presença (ligada = confirmado; a espera fica ligada, na sua lista) e o menu ⋮ com remover e tornar ou tirar admin.
 */
export default function ListasDoJogo({ jogo, podeGerir }: Props) {
  const grupos = separarJogadores(jogo.jogadores)
  const gestao = useGestaoDoJogo(jogo)
  const listas = [
    { titulo: 'Dentro', jogadores: grupos.confirmados, comInserir: true },
    { titulo: 'Lista de espera', jogadores: grupos.espera, comInserir: true },
    { titulo: 'Fora', jogadores: grupos.naoVao },
    { titulo: grupos.semResposta.length === 1 ? 'Convidado' : 'Convidados', jogadores: grupos.semResposta },
  ]

  return (
    <div className="listas-do-jogo">
      {listas.map(({ titulo, jogadores, comInserir }) => (
        <section key={titulo} className="bloco lista-do-jogo" aria-label={titulo}>
          <h2>
            {jogadores.length} {titulo}
          </h2>
          {jogadores.length > 0 && (
            <>
              <p className="lista-do-jogo__colunas" aria-hidden="true">
                <span>Jogadores</span>
                {podeGerir && <span>Presença</span>}
              </p>
              <PorTime itens={jogadores} className="lista-do-jogo__itens">
                {(jogador) => (
                  <LinhaDoJogador
                    key={jogador.id}
                    jogador={jogador}
                    prefixo={jogador.posicaoNaEspera ? `${jogador.posicaoNaEspera}º · ` : ''}
                    papel={papelNoJogo(jogador)}
                    chave={podeGerir ? gestao.chaveDe(jogador) : undefined}
                    remover={podeGerir ? gestao.removerDe(jogador) : undefined}
                    acoes={podeGerir ? gestao.acoesDe(jogador) : undefined}
                  />
                )}
              </PorTime>
            </>
          )}
          {podeGerir && comInserir && <InserirSemConta jogoId={jogo.id} />}
        </section>
      ))}
    </div>
  )
}

function papelNoJogo({ origem, administrador }: JogadorNoJogo) {
  if (origem === 'organizador') return 'Organizador'
  if (administrador) return 'Admin'
  return origem === 'convidado' ? 'Convidado' : undefined
}

/** O que o admin faz em cada linha: a chave da presença e as ações do menu ⋮. */
function useGestaoDoJogo(jogo: Jogo) {
  const ajustar = useAjustarPresenca(jogo.id)
  const remover = useRemoverDoJogo(jogo.id)
  const admins = useAdminsDoJogo(jogo.id)
  const notificar = useNotificar()
  const solto = avulsoSolto(jogo)
  const escolhidos = adminsEscolhidos(jogo.jogadores)

  const chaveDe = (jogador: JogadorNoJogo) => ({
    ligada: jogador.resposta === 'vou',
    ocupada: ajustar.isPending,
    aoTrocar: (ligada: boolean) =>
      ajustar.mutate(
        { usuarioId: jogador.id, resposta: ligada ? 'vou' : 'naoVou' },
        { onError: (erro) => notificar(avisoDeErro('Não deu para ajustar a presença', erro)) },
      ),
  })

  const trocarAdmin = (jogador: JogadorNoJogo) => {
    const novos = jogador.administrador ? escolhidos.filter((id) => id !== jogador.id) : [...escolhidos, jogador.id]
    admins.mutate(novos, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Admins atualizados', mensagem: `${jogador.nome} ${jogador.administrador ? 'deixou de ser' : 'agora é'} admin.` }),
      onError: (erro) => notificar(avisoDeErro('Não deu para trocar os admins', erro)),
    })
  }

  const removerDe = (jogador: JogadorNoJogo) => {
    if (jogador.origem === 'organizador') return undefined
    return {
      rotulo: 'Remover do jogo',
      pergunta: `Remover ${jogador.nome} do jogo?`,
      executar: () =>
        remover.mutate(jogador.id, {
          onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Jogador removido', mensagem: `${jogador.nome} saiu do jogo.` }),
          onError: (erro) => notificar(avisoDeErro('Não deu para remover', erro)),
        }),
    }
  }

  const acoesDe = (jogador: JogadorNoJogo): AcaoDoMenu[] => {
    if (jogador.origem === 'organizador' || jogador.semConta) return []
    if (!solto) return [{ rotulo: 'Admins do mensal', para: `/mensais/${jogo.mensalId}/mensalistas` }]
    return [{ rotulo: jogador.administrador ? 'Tirar admin' : 'Tornar admin', executar: () => trocarAdmin(jogador) }]
  }

  return { chaveDe, removerDe, acoesDe }
}
