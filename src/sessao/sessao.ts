import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, chamar, ErroDaApi, type Perfil } from '../api/cliente.ts'
import type { DadosPessoais } from '../cadastro/dados.ts'
import { apagarToken, lerToken, salvarToken } from './token.ts'

const chaveDoPerfil = ['perfil']

/** Primeiro passo do cadastro completo, para onde a trava leva quem ainda não completou. */
export const ROTA_DO_CADASTRO = '/cadastro/dados'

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

/** Passo 1 do cadastro: salva os dados e já atualiza o perfil em cache. */
export function useSalvarDados() {
  const cliente = useQueryClient()
  return useMutation({
    mutationFn: (dados: DadosPessoais) => chamar(api.PUT('/contas/perfil/dados', { body: dados })),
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
