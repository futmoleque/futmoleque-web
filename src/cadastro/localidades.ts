import { useQuery } from '@tanstack/react-query'
import { api, chamar } from '../api/cliente.ts'
import type { Opcao } from '../componentes/Combobox.tsx'

/** Estados e cidades do IBGE vêm da API e não mudam: ficam em cache até recarregar a página. */
export function useEstados() {
  return useQuery({
    queryKey: ['estados'],
    queryFn: async (): Promise<Opcao[]> =>
      (await chamar(api.GET('/estados'))).map((estado) => ({ valor: estado.uf, rotulo: `${estado.nome} (${estado.uf})` })),
    staleTime: Infinity,
  })
}

/** Cidades da UF escolhida; sem UF, nada é pedido. */
export function useCidades(uf: string) {
  return useQuery({
    queryKey: ['cidades', uf],
    queryFn: async (): Promise<Opcao[]> =>
      (await chamar(api.GET('/estados/{uf}/cidades', { params: { path: { uf } } }))).map((cidade) => ({
        valor: String(cidade.id),
        rotulo: cidade.nome,
      })),
    enabled: uf !== '',
    staleTime: Infinity,
  })
}
