import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { api, chamar, ErroDaApi } from '../api/cliente.ts'
import type { components } from '../api/esquema.ts'

type Esquemas = components['schemas']
export type DadosDoJogo = Esquemas['DadosDoJogo']
export type MensalResumo = Esquemas['MensalResumo']
export type Mensal = Esquemas['MensalResposta']
export type MembroDoMensal = Esquemas['MembroDoMensal']
export type JogoResumo = Esquemas['JogoResumo']
export type Jogo = Esquemas['JogoResposta']
export type JogadorNoJogo = Esquemas['JogadorNoJogo']
export type MinhaPresenca = Esquemas['MinhaPresenca']
export type Resposta = Esquemas['RespostaDePresenca']
export type PreviaDoConvite = Esquemas['ConviteResposta']
export type DiaDaSemana = Esquemas['DiaDaSemana']

/** Chaves do cache: mudar um jogo ou mensal invalida tudo de jogos (home, mensal e página do jogo). */
const chaves = {
  tudo: ['jogos'] as const,
  mensais: ['jogos', 'mensais'] as const,
  mensal: (id: string) => ['jogos', 'mensal', id] as const,
  membros: (id: string) => ['jogos', 'mensal', id, 'membros'] as const,
  proximos: ['jogos', 'proximos'] as const,
  jogo: (id: string) => ['jogos', 'jogo', id] as const,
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
export const useProximosJogos = () => useQuery({ queryKey: chaves.proximos, queryFn: () => listaOuVazia(api.GET('/jogos/proximos')) })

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

/** O organizador ajusta a presença de um jogador. */
export const useAjustarPresenca = (id: string) =>
  useMudancaNosJogos(({ usuarioId, resposta }: { usuarioId: string; resposta: 'vou' | 'naoVou' }) =>
    chamar(api.PUT('/jogos/{id}/jogadores/{usuarioId}/presenca', { params: { path: { id, usuarioId } }, body: { resposta } })),
  )

export const useEntrarNoConvite = (codigo: string) =>
  useMudancaNosJogos(() => chamar(api.POST('/convites/{codigo}/entrar', { params: { path: { codigo } } })))
