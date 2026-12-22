import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useRef, useState } from 'react'
import { api, chamar, ErroDaApi } from '../api/cliente.ts'
import type { components } from '../api/esquema.ts'
import type { Periodo } from './periodo.ts'

type Esquemas = components['schemas']
export type DadosDoJogo = Esquemas['DadosDoJogo']
export type MensalResumo = Esquemas['MensalResumo']
export type Mensal = Esquemas['MensalResposta']
export type MembroDoMensal = Esquemas['MembroDoMensal']
export type JogoResumo = Esquemas['JogoResumo']
export type JogoAnterior = Esquemas['JogoAnterior']
export type Jogo = Esquemas['JogoResposta']
export type JogadorNoJogo = Esquemas['JogadorNoJogo']
export type MinhaPresenca = Esquemas['MinhaPresenca']
export type Resposta = Esquemas['RespostaDePresenca']
export type PreviaDoConvite = Esquemas['ConviteResposta']
export type DiaDaSemana = Esquemas['DiaDaSemana']
export type JogadorEncontrado = Esquemas['JogadorEncontrado']
export type PeladaEncontrada = Esquemas['PeladaEncontrada']
export type Solicitacao = Esquemas['SolicitacaoResposta']
export type SemConta = Esquemas['JogadorSemConta']
export type EstatisticaDoJogador = Esquemas['EstatisticaDoJogador']

/** Chaves do cache: mudar um jogo ou mensal invalida tudo de jogos (home, mensal e página do jogo). */
const MINUTO = 60_000

const chaves = {
  tudo: ['jogos'] as const,
  mensais: ['jogos', 'mensais'] as const,
  mensal: (id: string) => ['jogos', 'mensal', id] as const,
  membros: (id: string) => ['jogos', 'mensal', id, 'membros'] as const,
  proximos: ['jogos', 'proximos'] as const,
  anteriores: ['jogos', 'anteriores'] as const,
  minhaCarta: ['jogos', 'minha-carta'] as const,
  totais: ['jogos', 'meus-totais'] as const,
  jogo: (id: string) => ['jogos', 'jogo', id] as const,
  estatisticas: (id: string) => ['jogos', 'jogo', id, 'estatisticas'] as const,
  semConta: (id: string) => ['jogos', 'jogo', id, 'semConta'] as const,
  avaliacao: (id: string) => ['jogos', 'jogo', id, 'avaliacao'] as const,
  organizador: (id: string) => ['jogos', 'jogo', id, 'organizador'] as const,
  resultado: (id: string) => ['jogos', 'jogo', id, 'resultado'] as const,
  rankingDoMensal: (id: string, periodo: Periodo) => ['jogos', 'mensal', id, 'ranking', periodo] as const,
  busca: (termo: string) => ['jogadores', 'busca', termo] as const,
  peladas: (termo: string) => ['jogos', 'peladas', termo] as const,
  solicitacoes: ['jogos', 'solicitacoes'] as const,
  convite: (codigo: string) => ['jogos', 'convite', codigo] as const,
}

/** Enquanto a rota ainda não existe no back (501), a lista vem vazia em vez de dar erro. */
async function listaOuVazia<T>(pedido: Promise<{ data?: T[]; error?: unknown; response: Response }>): Promise<T[]> {
  try {
    return await chamar(pedido)
  } catch (erro) {
    if (erro instanceof ErroDaApi && erro.status === 501) return []
    throw erro
  }
}

/** Os mensais de quem está logado, com o próximo jogo de cada um. */
export const useMensais = () => useQuery({ queryKey: chaves.mensais, queryFn: () => listaOuVazia(api.GET('/mensais')) })

/** Próximas peladas (mensais e avulsos agendados), por data. */
export type CartaDoInicio = Esquemas['CartaDoInicio']

/** A minha carta na home: a base ou a do prêmio que ainda vale. Busca de novo quando ela troca (`valeAte`). */
export const useMinhaCarta = () =>
  useQuery({
    queryKey: chaves.minhaCarta,
    queryFn: () => chamar(api.GET('/jogos/minha-carta')),
    refetchInterval: ({ state }) => (state.data?.valeAte ? Math.max(MINUTO, Date.parse(state.data.valeAte) - Date.now()) : false),
  })

/** Quantos jogos já joguei e a soma dos meus números: em todos ou só nos de um mensal (com os extras dele). */
export const useMeusTotais = (mensalId?: string, ligada = true) =>
  useQuery({
    queryKey: [...chaves.totais, mensalId ?? 'todos'],
    queryFn: () => chamar(api.GET('/jogos/meus-totais', { params: { query: { mensalId } } })),
    enabled: ligada,
  })

export const useProximosJogos = () => useQuery({ queryKey: chaves.proximos, queryFn: () => listaOuVazia(api.GET('/jogos/proximos')) })

const paginaDeAnteriores = (query: { soAvulsos?: boolean; pagina?: number }) => chamar(api.GET('/jogos/anteriores', { params: { query } }))

/** Todos os jogos que já joguei, do mais recente ao mais antigo, uma página por vez. */
export const useJogosAnteriores = () =>
  useInfiniteQuery({
    queryKey: chaves.anteriores,
    queryFn: ({ pageParam }) => paginaDeAnteriores({ pagina: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ temMais }, _paginas, atual) => (temMais ? atual + 1 : undefined),
  })

/** Os últimos avulsos que joguei, para a home. */
export const useAvulsosAnteriores = () => useQuery({ queryKey: [...chaves.anteriores, 'avulsos'], queryFn: () => paginaDeAnteriores({ soAvulsos: true }) })

export const useMensal = (id: string) =>
  useQuery({ queryKey: chaves.mensal(id), queryFn: () => chamar(api.GET('/mensais/{id}', { params: { path: { id } } })), enabled: Boolean(id) })

export const useMembros = (id: string, ligado = true) =>
  useQuery({
    queryKey: chaves.membros(id),
    queryFn: () => listaOuVazia(api.GET('/mensais/{id}/membros', { params: { path: { id } } })),
    enabled: ligado,
  })

export const useJogo = (id: string) =>
  useQuery({ queryKey: chaves.jogo(id), queryFn: () => chamar(api.GET('/jogos/{id}', { params: { path: { id } } })) })

export const usePreviaDoConvite = (codigo: string) =>
  useQuery({ queryKey: chaves.convite(codigo), queryFn: () => chamar(api.GET('/convites/{codigo}', { params: { path: { codigo } } })) })

/** Busca de novo tudo de jogos (ex.: um jogo acabou e sai das próximas peladas). */
export function useAtualizarJogos() {
  const cliente = useQueryClient()
  return useCallback(() => cliente.invalidateQueries({ queryKey: chaves.tudo }), [cliente])
}

/** Mutação que, ao dar certo, invalida tudo de jogos (a home e as páginas buscam de novo). */
function useMudancaNosJogos<E, S>(mudar: (entrada: E) => Promise<S>) {
  const cliente = useQueryClient()
  return useMutation({ mutationFn: mudar, onSuccess: () => cliente.invalidateQueries({ queryKey: chaves.tudo }) })
}

export const useCriarMensal = () =>
  useMudancaNosJogos((corpo: Esquemas['MensalRequisicao']) => chamar(api.POST('/mensais', { body: corpo })))

export const useEditarMensal = (id: string) =>
  useMudancaNosJogos((corpo: Esquemas['MensalRequisicao']) => chamar(api.PUT('/mensais/{id}', { params: { path: { id } }, body: corpo })))

export const useNovoCodigoDoMensal = (id: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/mensais/{id}/convite', { params: { path: { id } } })))

export const useCriarAvulso = () =>
  useMudancaNosJogos((corpo: Esquemas['AvulsoRequisicao']) => chamar(api.POST('/jogos', { body: corpo })))

export const useEditarJogo = (id: string) =>
  useMudancaNosJogos((corpo: Esquemas['JogoRequisicao']) => chamar(api.PUT('/jogos/{id}', { params: { path: { id } }, body: corpo })))

export const useCancelarJogo = (id: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/jogos/{id}/cancelar', { params: { path: { id } } })))

export const useNovoCodigoDoJogo = (id: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/jogos/{id}/convite', { params: { path: { id } } })))

export const useResponderPresenca = (id: string) =>
  useMudancaNosJogos((resposta: 'vou' | 'naoVou') =>
    chamar(api.PUT('/jogos/{id}/presenca', { params: { path: { id } }, body: { resposta } })),
  )

/** Um admin ajusta a presença de um jogador (até o fim do jogo). */
export const useAjustarPresenca = (id: string) =>
  useMudancaNosJogos(({ usuarioId, resposta }: { usuarioId: string; resposta: 'vou' | 'naoVou' }) =>
    chamar(api.PUT('/jogos/{id}/jogadores/{usuarioId}/presenca', { params: { path: { id, usuarioId } }, body: { resposta } })),
  )

export const useEntrarNoConvite = (codigo: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/convites/{codigo}/entrar', { params: { path: { codigo } } })))

/** Menos de 3 letras não busca: a API devolveria a lista vazia. */
export const BUSCA_MINIMA = 3

/** Jogadores por apelido ou nome (a partir de 3 letras, até 10), para convidar. */
export function useBuscarJogadores(termo: string) {
  const busca = termo.trim()
  return useQuery({
    queryKey: chaves.busca(busca),
    queryFn: () => chamar(api.GET('/jogadores', { params: { query: { busca } } })),
    enabled: busca.length >= BUSCA_MINIMA,
  })
}

/** Mensais e avulsos soltos pelo nome (a partir de 3 letras) ou pelo código do convite. */
export function useBuscarPeladas(termo: string) {
  const busca = termo.trim()
  return useQuery({
    queryKey: chaves.peladas(busca),
    queryFn: () => chamar(api.GET('/peladas', { params: { query: { busca } } })),
    enabled: busca.length >= BUSCA_MINIMA,
  })
}

/** Mutação que busca tudo de jogos de novo também no erro: um 409 quer dizer que a tela estava velha. */
function useMudancaConcorrente<E, S>(mudar: (entrada: E) => Promise<S>) {
  const cliente = useQueryClient()
  return useMutation({ mutationFn: mudar, onSettled: () => cliente.invalidateQueries({ queryKey: chaves.tudo }) })
}

/** Pede para entrar numa pelada achada na busca; quem responde são os admins. */
export const usePedirParaEntrar = () =>
  useMudancaConcorrente((corpo: Esquemas['SolicitacaoRequisicao']) => chamar(api.POST('/solicitacoes', { body: corpo })))

const INTERVALO_DAS_SOLICITACOES = 30_000

/** Pendentes das peladas que eu administro: busca de novo ao voltar para a janela e, com ela à vista, a cada 30 s. */
export const useSolicitacoes = () =>
  useQuery({
    queryKey: chaves.solicitacoes,
    queryFn: () => listaOuVazia(api.GET('/solicitacoes')),
    refetchInterval: INTERVALO_DAS_SOLICITACOES,
    refetchOnWindowFocus: 'always',
  })

/** A primeira resposta de um admin vale; a de quem chega depois volta 409. */
export const useResponderSolicitacao = () =>
  useMudancaConcorrente(({ id, resposta }: { id: string; resposta: 'aceitar' | 'recusar' }) => {
    const params = { path: { id } }
    return chamar(resposta === 'aceitar' ? api.POST('/solicitacoes/{id}/aceitar', { params }) : api.POST('/solicitacoes/{id}/recusar', { params }))
  })

/** Súmula do jogo: os números de cada jogador e quem já avaliou. */
export const useEstatisticas = (id: string, ligado: boolean) =>
  useQuery({
    queryKey: chaves.estatisticas(id),
    queryFn: () => listaOuVazia(api.GET('/jogos/{id}/estatisticas', { params: { path: { id } } })),
    enabled: ligado,
  })

/** Os escolhidos em Convidar; `aoEntrar` avisa cada um que já entrou, onde a rota recebe um por vez. */
export type Convite = { usuarioIds: string[]; aoEntrar: (usuarioId: string) => void }

/** Um pedido por jogador, na ordem; para no primeiro erro (quem já entrou fica). */
const umPorVez = (adicionar: (usuarioId: string) => Promise<unknown>) => async ({ usuarioIds, aoEntrar }: Convite) => {
  for (const usuarioId of usuarioIds) {
    await adicionar(usuarioId)
    aoEntrar(usuarioId)
  }
}

/** Antes do início: os escolhidos entram de uma vez em Convidados e respondem do lado deles. */
export const useConvidarParaOJogo = (id: string) =>
  useMudancaConcorrente(({ usuarioIds }: Convite) => chamar(api.POST('/jogos/{id}/convidados', { params: { path: { id } }, body: { usuarioIds } })))

/** Com o jogo rolando: cada escolhido entra confirmado. */
export const useAdicionarAoJogo = (id: string) =>
  useMudancaConcorrente(umPorVez((usuarioId) => chamar(api.POST('/jogos/{id}/jogadores', { params: { path: { id } }, body: { usuarioId } }))))

/** Jogadores sem conta que já jogaram neste mensal e não estão neste jogo (só admin). */
export const useSemConta = (id: string) =>
  useQuery({ queryKey: chaves.semConta(id), queryFn: () => chamar(api.GET('/jogos/{id}/sem-conta', { params: { path: { id } } })) })

/** Põe no jogo quem não está no app: só o nome e a posição. */
export const useInserirSemConta = (id: string) =>
  useMudancaNosJogos((corpo: Esquemas['JogadorSemContaRequisicao']) => chamar(api.POST('/jogos/{id}/sem-conta', { params: { path: { id } }, body: corpo })))

/** Sorteia os times sem gravar: quem confirma manda em useSalvarTimes. */
export const useSortearTimes = (id: string) =>
  useMutation({ mutationFn: (quantidade: number) => chamar(api.POST('/jogos/{id}/times/sortear', { params: { path: { id } }, body: { quantidade } })) })

/** Grava os times (a ordem da lista é o número); a lista vazia desfaz. */
export const useSalvarTimes = (id: string) =>
  useMudancaNosJogos((corpo: Esquemas['TimesRequisicao']) => chamar(api.PUT('/jogos/{id}/times', { params: { path: { id } }, body: corpo })))

export const useRemoverDoJogo = (id: string) =>
  useMudancaNosJogos((usuarioId: string) => chamar(api.DELETE('/jogos/{id}/jogadores/{usuarioId}', { params: { path: { id, usuarioId } } })))

/** Admins escolhidos do avulso solto (o organizador segue admin de qualquer jeito). */
export const useAdminsDoJogo = (id: string) =>
  useMudancaNosJogos((usuarioIds: string[]) => chamar(api.PUT('/jogos/{id}/administradores', { params: { path: { id } }, body: { usuarioIds } })))

export const useAdicionarAoMensal = (id: string) =>
  useMudancaConcorrente(umPorVez((usuarioId) => chamar(api.POST('/mensais/{id}/membros', { params: { path: { id } }, body: { usuarioId } }))))

export const useRemoverDoMensal = (id: string) =>
  useMudancaNosJogos((usuarioId: string) => chamar(api.DELETE('/mensais/{id}/membros/{usuarioId}', { params: { path: { id, usuarioId } } })))

/** Admins escolhidos do mensal: valem para o mensal e todos os jogos dele. */
export const useAdminsDoMensal = (id: string) =>
  useMudancaNosJogos((usuarioIds: string[]) => chamar(api.PUT('/mensais/{id}/administradores', { params: { path: { id } }, body: { usuarioIds } })))

type ValoresDaSumula = Record<'gols' | 'assistencias' | 'defesas' | 'desarmes', number>

/**
 * Lançar a súmula (só admin): cada toque aparece na hora (otimista, em `pendentes`) e vai para a API numa fila por
 * jogador: no máximo um PUT por jogador em voo; toques rápidos enquanto ele voa ficam só com o último valor, que
 * sai quando o anterior volta. Assim nenhum toque se perde e respostas fora de ordem não sobrescrevem um valor
 * mais novo. A resposta (a súmula inteira) vai para o cache; em erro, o número do jogador volta ao da API.
 */
export function useLancarEstatisticas(id: string) {
  const cliente = useQueryClient()
  const [pendentes, setPendentes] = useState<Record<string, ValoresDaSumula>>({})
  const [erro, setErro] = useState<Error | null>(null)
  const fila = useRef(new Map<string, ValoresDaSumula>())
  const emVoo = useRef(new Set<string>())

  /** Manda o último valor da fila do jogador até ela esvaziar; no fim, a tela volta a mostrar o que está no cache. */
  const enviar = useCallback(
    async (usuarioId: string) => {
      emVoo.current.add(usuarioId)
      for (let valores = fila.current.get(usuarioId); valores; valores = fila.current.get(usuarioId)) {
        fila.current.delete(usuarioId)
        try {
          const sumula = await chamar(api.PUT('/jogos/{id}/estatisticas/{usuarioId}', { params: { path: { id, usuarioId } }, body: valores }))
          cliente.setQueryData(chaves.estatisticas(id), sumula)
          // Os meus números também estão na avaliação: sem isto, revê-la mandaria os de antes.
          void cliente.invalidateQueries({ queryKey: chaves.avaliacao(id) })
          void cliente.invalidateQueries({ queryKey: chaves.totais })
        } catch (falha) {
          fila.current.delete(usuarioId)
          setErro(falha as Error)
        }
      }
      emVoo.current.delete(usuarioId)
      setPendentes((atuais) => {
        const outros = { ...atuais }
        delete outros[usuarioId]
        return outros
      })
    },
    [cliente, id],
  )

  const lancar = useCallback(
    (usuarioId: string, valores: ValoresDaSumula) => {
      setErro(null)
      setPendentes((atuais) => ({ ...atuais, [usuarioId]: valores }))
      fila.current.set(usuarioId, valores)
      if (!emVoo.current.has(usuarioId)) void enviar(usuarioId)
    },
    [enviar],
  )

  return { pendentes, lancar, erro }
}

/** Encerrar partida (só admin, em andamento): o jogo volta finalizado; troca no cache e busca de novo as listas. */
export function useEncerrarPartida(id: string) {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: () => chamar(api.POST('/jogos/{id}/encerrar', { params: { path: { id } } })),
    onSuccess: (jogo) => {
      cliente.setQueryData(chaves.jogo(id), jogo)
      void cliente.invalidateQueries({ queryKey: chaves.proximos })
      void cliente.invalidateQueries({ queryKey: chaves.mensais })
      void cliente.invalidateQueries({ queryKey: ['jogos', 'mensal'] })
    },
  })
}

/** Finalizar as estatísticas (só admin, no lançamento): a votação abre agora, por 24 h. */
export const useFinalizarEstatisticas = (id: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/jogos/{id}/estatisticas/finalizar', { params: { path: { id } } })))

/** De quanto em quanto tempo o admin vê quantos já votaram, com a tela aberta. */
const INTERVALO_DOS_VOTOS = 30_000

export type Avaliacao = Esquemas['AvaliacaoResposta']
export type CorpoDaAvaliacao = Esquemas['AvaliacaoRequisicao']
export type ParticipanteDaAvaliacao = Esquemas['ParticipanteDaAvaliacao']
export type Resultado = Esquemas['ResultadoResposta']
export type RankingDoAno = Esquemas['RankingDoAno']
export type FaseDaAvaliacao = Esquemas['FaseDaAvaliacao']

/** A avaliação do jogo: fase, prazo, participantes e o que eu já mandei (só as notas que eu dei). `acompanhar` busca de novo sozinha, para o admin ver os votos chegando. */
export const useAvaliacao = (id: string, ligada = true, acompanhar = false) =>
  useQuery({
    queryKey: chaves.avaliacao(id),
    queryFn: () => chamar(api.GET('/jogos/{id}/avaliacao', { params: { path: { id } } })),
    enabled: ligada,
    refetchInterval: acompanhar && INTERVALO_DOS_VOTOS,
  })

/** O que acharam dos jogos de quem organiza este (comentários anônimos). */
export const useAvaliacoesDoOrganizador = (id: string) =>
  useQuery({ queryKey: chaves.organizador(id), queryFn: () => chamar(api.GET('/jogos/{id}/organizador/avaliacoes', { params: { path: { id } } })) })

/** Rankings, destaques e números da partida, depois de publicado (409 antes). */
export const useResultado = (id: string) =>
  useQuery({ queryKey: chaves.resultado(id), queryFn: () => chamar(api.GET('/jogos/{id}/resultado', { params: { path: { id } } })) })

/** As partidas publicadas do mensal no período: as estatísticas somadas e a média das notas. O mês só abre depois que termina: até lá, nem pergunta. */
export const useRankingDoMensal = (id: string, periodo: Periodo, fechado = true) =>
  useQuery({ queryKey: chaves.rankingDoMensal(id, periodo), queryFn: () => chamar(api.GET('/mensais/{id}/ranking', { params: { path: { id }, query: periodo } })), enabled: fechado })

/**
 * Minhas estatísticas, as notas que dei e a experiência (pode reenviar até fechar). Busca tudo de novo também no erro:
 * a avaliação pode ter fechado, ou alguém pode ter saído dela com "Não fui".
 */
export const useEnviarAvaliacao = (id: string) =>
  useMudancaConcorrente((corpo: CorpoDaAvaliacao) => chamar(api.PUT('/jogos/{id}/avaliacao', { params: { path: { id } }, body: corpo })))

/** Não fui ao jogo: saio dos participantes, e as minhas notas e estatísticas são apagadas. Sem volta. */
export const useNaoFui = (id: string) =>
  useMudancaConcorrente(() => chamar(api.POST('/jogos/{id}/avaliacao/nao-fui', { params: { path: { id } } })))

/** Finalizar a votação antes das 24 h (só admin, quando todos os que têm conta votaram). */
export const useFinalizarVotacao = (id: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/jogos/{id}/avaliacao/encerrar', { params: { path: { id } } })))

/** Aprovar e publicar o ranking (só admin, depois do fim): fecha a avaliação e trava estatísticas e notas. */
export const usePublicarRanking = (id: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/jogos/{id}/ranking/publicar', { params: { path: { id } } })))
