import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useOutletContext } from 'react-router'
import { api, chamar, ErroDaApi, quandoPerderSessao, type Perfil } from '../api/cliente.ts'
import type { DadosPessoais } from '../cadastro/dados.ts'
import type { Atributos, PeDominante, Posicoes } from '../cadastro/passos.ts'
import { apagarToken, lerToken, salvarToken } from './token.ts'

const chaveDoPerfil = ['perfil']

/** Perfil de quem está logado, ou null sem sessão. Um 401 encerra a sessão. */
export function usePerfil() {
  return useQuery({ queryKey: chaveDoPerfil, queryFn: buscarPerfil, staleTime: 5 * 60_000 })
}

async function buscarPerfil(): Promise<Perfil | null> {
  if (!lerToken()) return null
  try {
    return await chamar(api.GET('/contas/perfil'))
  } catch (erro) {
    if (erro instanceof ErroDaApi && erro.status === 401) {
      apagarToken()
      return null
    }
    throw erro
  }
}

export function useEntrar() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: async (dados: { email: string; senha: string }) => {
      salvarToken(await chamar(api.POST('/contas/login', { body: dados })))
      return buscarPerfil()
    },
    onSuccess: (perfil) => cliente.setQueryData(chaveDoPerfil, perfil),
  })
}

/** Salva um passo do cadastro e já atualiza o perfil em cache (a trava passa a liberar o passo seguinte). */
function useSalvarNoPerfil<T>(salvar: (corpo: T) => Promise<Perfil>) {
  const cliente = useQueryClient()
  return useMutation({ mutationFn: salvar, onSuccess: (perfil) => cliente.setQueryData(chaveDoPerfil, perfil) })
}

export const useSalvarDados = () => useSalvarNoPerfil((corpo: DadosPessoais) => chamar(api.PUT('/contas/perfil/dados', { body: corpo })))

export const useSalvarPe = () => useSalvarNoPerfil((corpo: { peDominante: PeDominante }) => chamar(api.PUT('/contas/perfil/pe', { body: corpo })))

export const useSalvarPosicoes = () => useSalvarNoPerfil((corpo: Posicoes) => chamar(api.PUT('/contas/perfil/posicoes', { body: corpo })))

export const useSalvarAtributos = () => useSalvarNoPerfil((corpo: Atributos) => chamar(api.PUT('/contas/perfil/atributos', { body: corpo })))

/** Envia a foto da cartinha (multipart, campo "foto"); o perfil volta com a nova fotoAtualizadaEm. */
export const useEnviarFoto = () =>
  useSalvarNoPerfil((foto: Blob) =>
    chamar(
      api.PUT('/contas/perfil/foto', {
        body: { foto: foto as unknown as string },
        bodySerializer: (corpo) => {
          const formulario = new FormData()
          formulario.append('foto', corpo.foto as unknown as Blob, 'foto')
          return formulario
        },
      }),
    ),
  )

export function useSair() {
  const cliente = useQueryClient()
  return () => {
    apagarToken()
    cliente.setQueryData(chaveDoPerfil, null)
  }
}

/** Sessão recusada pela API (token vencido): sai da sessão, e a RotaProtegida leva para /entrar. */
export function useFimDaSessao() {
  const cliente = useQueryClient()
  useEffect(() => quandoPerderSessao(() => cliente.setQueryData(chaveDoPerfil, null)), [cliente])
}

/**
 * Perfil dentro das rotas logadas, vindo da RotaProtegida. Nunca é null: se a sessão cai,
 * a RotaProtegida leva para /entrar antes de as telas de dentro verem o perfil vazio.
 */
export const usePerfilLogado = () => useOutletContext<Perfil>()
