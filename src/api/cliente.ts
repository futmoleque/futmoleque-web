import createClient from 'openapi-fetch'
import { lerToken } from '../sessao/token.ts'
import type { components, paths } from './esquema.ts'

export type Perfil = components['schemas']['PerfilResposta']

/** Nome no topo: o apelido, senão o primeiro nome; nunca o e-mail. Antes do passo 1, "Jogador". */
export const nomeDeExibicao = (perfil: Perfil) =>
  perfil.dados?.apelido ?? perfil.dados?.nome.split(' ').find(Boolean) ?? 'Jogador'

type Problema = components['schemas']['HttpValidationProblemDetails']

export const urlDaApi = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

/** Cliente tipado da API, gerado do contrato (npm run gerar:api). Manda o JWT quando há sessão. */
export const api = createClient<paths>({
  baseUrl: urlDaApi,
  fetch: (pedido) => globalThis.fetch(pedido),
})

api.use({
  onRequest({ request }) {
    const token = lerToken()
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    return request
  },
})

/** Erro de uma chamada à API, com as mensagens do Problem Details prontas para a tela. */
export class ErroDaApi extends Error {
  readonly status: number
  readonly mensagens: string[]
  /** Erros por campo do Problem Details (ex.: apelido), para mostrar no próprio campo. */
  readonly campos: Record<string, string[]>

  constructor(status: number, problema: unknown) {
    const mensagens = mensagensDo(problema as Problema | undefined, status)
    super(mensagens.join(' '))
    this.status = status
    this.mensagens = mensagens
    this.campos = (problema as Problema | undefined)?.errors ?? {}
  }
}

/** Devolve os dados da resposta ou lança ErroDaApi. */
export async function chamar<T>(resposta: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  const { data, error, response } = await resposta
  if (!response.ok) throw new ErroDaApi(response.status, error)
  return data as T
}

function mensagensDo(problema: Problema | undefined, status: number): string[] {
  const deCampos = Object.values(problema?.errors ?? {}).flat()
  if (deCampos.length > 0) return deCampos
  if (problema?.detail) return [problema.detail]
  if (status >= 500 || status === 0) return ['A API está fora do ar ou deu erro. Tente de novo.']
  return [problema?.title ?? 'Não deu certo. Tente de novo.']
}
