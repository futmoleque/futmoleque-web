import { useNotificar } from '../componentes/notificacoes.ts'
import { useAdminsDoJogo, useAjustarPresenca, useRemoverDoJogo, type JogadorNoJogo, type Jogo } from './api.ts'
import { adminsEscolhidos, avisoDeErro, avulsoSolto, ORIGENS, separarJogadores } from './detalhes.ts'
import LinhaDoJogador from './LinhaDoJogador.tsx'
import type { AcaoDoMenu } from './MenuDaLinha.tsx'

type Props = { jogo: Jogo; podeGerir: boolean }

/**
 * Confirmados, Na espera, Não vão e Sem resposta. Para admin (até o fim do jogo), cada linha tem a chave da presença
 * (ligada = confirmado; a espera fica ligada, na sua lista), o botão de remover e o menu ⋮ com tornar ou tirar admin.
 */
export default function ListasDoJogo({ jogo, podeGerir }: Props) {
  const grupos = separarJogadores(jogo.jogadores)
  const gestao = useGestaoDoJogo(jogo)

  const listas = [
    { titulo: 'Confirmados', contagem: `${grupos.confirmados.length} de ${jogo.dados.vagas} vagas`, jogadores: grupos.confirmados, vazia: 'Ninguém confirmou ainda.' },
    { titulo: 'Na espera', contagem: String(grupos.espera.length), jogadores: grupos.espera, vazia: 'Ninguém na espera.' },
    { titulo: 'Não vão', contagem: String(grupos.naoVao.length), jogadores: grupos.naoVao, vazia: 'Ninguém avisou que não vai.' },
    { titulo: 'Sem resposta', contagem: String(grupos.semResposta.length), jogadores: grupos.semResposta, vazia: 'Todo mundo respondeu.' },
  ]

  return (
    <div className="listas-do-jogo">
      {listas.map((lista) => (
        <section key={lista.titulo} className="cartao lista-do-jogo" aria-label={lista.titulo}>
          <header className="lista-do-jogo__cabeca">
            <h2>{lista.titulo}</h2>
            <span className="selo selo--escuro">{lista.contagem}</span>
          </header>
          {lista.jogadores.length === 0 ? (
            <p className="lista-do-jogo__vazia">{lista.vazia}</p>
          ) : (
            <ul className="lista-do-jogo__itens">
              {lista.jogadores.map((jogador) => (
                <LinhaDoJogador
                  key={jogador.id}
                  nome={jogador.nome}
                  posicao={jogador.posicao}
                  prefixo={jogador.posicaoNaEspera ? `${jogador.posicaoNaEspera}º · ` : ''}
                  organizador={jogador.origem === 'organizador'}
                  administrador={jogador.administrador}
                  selo={ORIGENS[jogador.origem]}
                  chave={podeGerir ? gestao.chaveDe(jogador) : undefined}
                  remover={podeGerir ? gestao.removerDe(jogador) : undefined}
                  acoes={podeGerir ? gestao.acoesDe(jogador) : undefined}
                />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}

/** O que o admin faz em cada linha: a chave da presença, remover e as ações do menu ⋮. */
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
    if (jogador.origem === 'organizador') return []
    if (!solto) return [{ rotulo: 'Admins do mensal', para: `/mensais/${jogo.mensalId}` }]
    return [{ rotulo: jogador.administrador ? 'Tirar admin' : 'Tornar admin', executar: () => trocarAdmin(jogador) }]
  }

  return { chaveDe, removerDe, acoesDe }
}
