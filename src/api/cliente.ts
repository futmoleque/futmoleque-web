import createClient from 'openapi-fetch'
import { apagarToken, lerToken, salvarToken } from '../sessao/token.ts'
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

/** Rota consultada sozinha de tempos em tempos: não renova o token, senão quem deixa a tela aberta nunca sairia. */
const ehConsultaAutomatica = (pedido: Request) => pedido.method === 'GET' && new URL(pedido.url).pathname.match(/\/(solicitacoes|avaliacao)$/) !== null

const avisosDeFimDaSessao = new Set<() => void>()

/** Avisa quando a API recusar a sessão (token vencido). Devolve a função que desliga o aviso. */
export function quandoPerderSessao(avisar: () => void) {
  avisosDeFimDaSessao.add(avisar)
  return () => {
    avisosDeFimDaSessao.delete(avisar)
  }
}

api.use({
  onRequest({ request }) {
    const token = lerToken()
    if (token) request.headers.set('Authorization', `Bearer ${token}`)
    return request
  },
  /**
   * O token vale 1 hora e a API manda um novo a cada resposta de sucesso: troca o salvo (se ninguém saiu no meio).
   * Um 401 fora do login quer dizer sessão vencida: apaga o token e avisa quem cuida da sessão.
   */
  onResponse({ request, response }) {
    const renovado = response.headers.get('X-Token-Renovado')
    const expiraEm = response.headers.get('X-Token-Expira-Em')
    if (response.ok && renovado && expiraEm && lerToken() && !ehConsultaAutomatica(request)) salvarToken({ token: renovado, expiraEm })

    if (response.status === 401 && !new URL(request.url).pathname.endsWith('/contas/login')) {
      apagarToken()
      avisosDeFimDaSessao.forEach((avisar) => avisar())
    }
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
