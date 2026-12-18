// JWT da sessão no localStorage. Sem refresh token na v1: vencido, pede login de novo.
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
