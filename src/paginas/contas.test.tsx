import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'

const amanha = new Date(Date.now() + 86_400_000).toISOString()
const dados = { nome: 'Ana Souza', apelido: 'Ana', dataNascimento: '1995-05-20', celular: '11987654321', cidade: 'São Paulo', uf: 'SP', peDominante: 'direito' }
const perfil = { id: '00000000-0000-0000-0000-000000000001', email: 'ana@exemplo.com', cadastroCompleto: true, dados, posicoes: { principal: 'MEI', secundaria: null } }

function entrarComo(email: string, senha: string) {
  preencher('E-mail', email)
  preencher('Senha', senha)
  clicar('Entrar')
}

describe('contas', () => {
  it('cadastra e pede a confirmação do e-mail', async () => {
    const pedidos = simularApi({ 'POST /contas/cadastro': { status: 201, corpo: perfil } })
    abrir('/cadastro')

    preencher('E-mail', 'ana@exemplo.com')
    preencher(/^Senha/, 'senha123')
    clicar('Criar conta')

    expect(await screen.findByRole('heading', { name: 'Confirme seu e-mail' })).toBeDefined()
    expect(await pedidos[0].json()).toEqual({ email: 'ana@exemplo.com', senha: 'senha123' })
  })

  it('confirma o e-mail com os dados do link', async () => {
    const pedidos = simularApi({ 'POST /contas/confirmar-email': { status: 204 } })
    abrir('/confirmar-email?email=ana%40exemplo.com&token=abc_123')

    clicar('Confirmar')

    expect(await screen.findByRole('heading', { name: 'E-mail confirmado' })).toBeDefined()
    expect(await pedidos[0].json()).toEqual({ email: 'ana@exemplo.com', token: 'abc_123' })
  })

  it('entra, guarda o token e abre o início do jogador', async () => {
    const pedidos = simularApi({
      'POST /contas/login': { status: 200, corpo: { token: 'jwt-de-teste', expiraEm: amanha } },
      'GET /contas/perfil': { status: 200, corpo: perfil },
    })
    abrir('/entrar')

    entrarComo('ana@exemplo.com', 'senha123')

    expect(await screen.findByRole('heading', { name: 'Olá, craque!' })).toBeDefined()
    expect(pedidos[1].headers.get('Authorization')).toBe('Bearer jwt-de-teste')
  })

  it('mostra o erro da API e oferece reenviar a confirmação quando o e-mail não foi confirmado', async () => {
    simularApi({ 'POST /contas/login': { status: 403, corpo: { status: 403, detail: 'Confirme seu e-mail antes de entrar.' } } })
    abrir('/entrar')

    entrarComo('ana@exemplo.com', 'senha123')

    expect((await screen.findByRole('alert')).textContent).toBe('Confirme seu e-mail antes de entrar.')
    expect(screen.getByRole('button', { name: 'Reenviar o e-mail de confirmação' })).toBeDefined()
  })

  it('mostra os erros de validação por campo', async () => {
    simularApi({ 'POST /contas/redefinir-senha': { status: 400, corpo: { errors: { novaSenha: ['A senha precisa ter um número.'] } } } })
    abrir('/redefinir-senha?email=ana%40exemplo.com&token=abc')

    preencher(/^Senha nova/, 'semnumero')
    clicar('Salvar senha')

    expect((await screen.findByRole('alert')).textContent).toBe('A senha precisa ter um número.')
  })

  it('abre o menu do usuário no topo, vai ao perfil e sai da conta', async () => {
    localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: perfil } })
    abrir('/')

    fireEvent.click(await screen.findByRole('button', { name: 'Ana' }))
    fireEvent.click(screen.getByRole('link', { name: 'Meu perfil' }))
    expect(await screen.findByRole('heading', { name: 'Meu perfil' })).toBeDefined()

    fireEvent.click(screen.getByRole('button', { name: 'Ana' }))
    clicar('Sair')
    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined()
    expect(localStorage.getItem('futmoleque.sessao')).toBeNull()
  })

  it('manda para o login quem abre o perfil sem sessão', async () => {
    simularApi({})
    abrir('/perfil')

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined()
  })
})

describe('cadastro do jogador · passo 1', () => {
  const semDados = { ...perfil, cadastroCompleto: false, dados: null, posicoes: null }

  it('mostra o erro de cada campo e não avança com campo obrigatório vazio', async () => {
    localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: semDados } })
    abrir('/cadastro/dados')

    await screen.findByRole('button', { name: 'Avançar' })
    clicar('Avançar')

    expect(screen.getByLabelText('Nome completo').getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Informe o apelido.')).toBeDefined()
    expect(screen.getByText('Escolha o pé dominante.')).toBeDefined()
    expect(screen.queryByText('Dados conferidos.')).toBeNull()
  })

  it('aplica as máscaras e confere os dados', async () => {
    localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: semDados } })
    abrir('/cadastro/dados')

    await screen.findByLabelText('Nome completo')
    preencher('Nome completo', 'Ana Souza')
    preencher('Apelido', 'Ana')
    preencher('Nascimento', '20051995')
    preencher('Celular', '11987654321')
    preencher('Cidade', 'São Paulo')
    fireEvent.change(screen.getByLabelText('UF'), { target: { value: 'SP' } })
    fireEvent.click(screen.getByLabelText('Direito'))
    clicar('Avançar')

    expect((screen.getByLabelText('Nascimento') as HTMLInputElement).value).toBe('20/05/1995')
    expect((screen.getByLabelText('Celular') as HTMLInputElement).value).toBe('(11) 98765-4321')
    expect(await screen.findByText('Dados conferidos.')).toBeDefined()
  })
})
