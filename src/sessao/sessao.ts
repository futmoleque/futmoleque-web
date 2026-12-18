import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, chamar, ErroDaApi, type Perfil } from '../api/cliente.ts'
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

export function useSair() {
  const cliente = useQueryClient()
  return () => {
    apagarToken()
    cliente.setQueryData(chaveDoPerfil, null)
  }
}

export function useAtualizarPerfil() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (nome: string) => chamar(api.PUT('/contas/perfil', { body: { nome } })),
    onSuccess: (perfil) => cliente.setQueryData(chaveDoPerfil, perfil),
  })
}
