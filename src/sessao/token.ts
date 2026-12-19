// JWT da sessão no localStorage. Vale 1 hora e é trocado a cada resposta de sucesso da API (cliente.ts): quem fica 1 hora parado entra de novo.
const chave = 'futmoleque.sessao'

type Sessao = { token: string; expiraEm: string }

export function salvarToken(sessao: Sessao) {
  localStorage.setItem(chave, JSON.stringify(sessao))
}

export function lerToken(): string | null {
  const salvo = localStorage.getItem(chave)
  if (!salvo) return null
  const sessao = JSON.parse(salvo) as Sessao
  if (new Date(sessao.expiraEm) <= new Date()) {
    apagarToken()
    return null
  }
  return sessao.token
}

export function apagarToken() {
  localStorage.removeItem(chave)
}
