import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'

const amanha = new Date(Date.now() + 86_400_000).toISOString()
const dados = { nome: 'Ana Souza', apelido: 'Ana', dataNascimento: '1995-05-20', celular: '11987654321', uf: 'SP', cidadeId: 3550308, cidade: 'São Paulo', nomeNaCarta: 'apelido' }
const perfil = { id: '00000000-0000-0000-0000-000000000001', email: 'ana@exemplo.com', cadastroCompleto: true, dados, peDominante: 'direito', posicoes: { principal: 'MEI', secundaria: null }, atributos: { velocidade: 2, chute: 2, passe: 2, drible: 2, defesa: 1, fisico: 1, folego: 0 }, cartinha: { categoria: 'bronze', partidas: 0, fotoAtualizadaEm: null } }

function entrarComo(email: string, senha: string) {
  preencher('E-mail', email)
  preencher('Senha', senha)
  clicar('Entrar')
}

describe('contas', () => {
  it('cadastra e pede a confirmação do e-mail', async () => {
    const pedidos = simularApi({ 'POST /contas/cadastro': { status: 202 } })
    abrir('/cadastro')

    preencher('E-mail', 'ana@exemplo.com')
    preencher(/^Senha/, 'senha123')
    preencher('Confirmar senha', 'senha123')
    clicar('Criar conta')

    expect(await screen.findByRole('heading', { name: 'Confirme seu e-mail' })).toBeDefined()
    expect(await pedidos[0].json()).toEqual({ email: 'ana@exemplo.com', senha: 'senha123' })
  })

  it('não cadastra com a confirmação diferente da senha', async () => {
    const pedidos = simularApi({ 'POST /contas/cadastro': { status: 202 } })
    abrir('/cadastro')

    preencher('E-mail', 'ana@exemplo.com')
    preencher(/^Senha/, 'senha123')
    preencher('Confirmar senha', 'senha124')
    clicar('Criar conta')

    expect((await screen.findByText('As senhas não são iguais.')).id).toBe('confirmarSenha-erro')
    expect(screen.getByLabelText('Confirmar senha').getAttribute('aria-invalid')).toBe('true')
    expect(pedidos).toHaveLength(0)
  })

  it('mostra e esconde a senha digitada no login', () => {
    abrir('/entrar')
    const senha = screen.getByLabelText('Senha')
    expect(senha.getAttribute('type')).toBe('password')

    clicar('Mostrar senha')
    expect(senha.getAttribute('type')).toBe('text')

    clicar('Esconder senha')
    expect(senha.getAttribute('type')).toBe('password')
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

    expect(await screen.findByRole('heading', { name: 'Meus jogos', level: 1 })).toBeDefined()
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
    preencher('Confirmar senha', 'semnumero')
    clicar('Salvar senha')

    expect((await screen.findByRole('alert')).textContent).toBe('A senha precisa ter um número.')
  })

  it('não salva a senha nova com a confirmação diferente', async () => {
    const pedidos = simularApi({ 'POST /contas/redefinir-senha': { status: 204 } })
    abrir('/redefinir-senha?email=ana%40exemplo.com&token=abc')

    preencher(/^Senha nova/, 'senha123')
    preencher('Confirmar senha', 'senha321')
    clicar('Salvar senha')

    expect(await screen.findByText('As senhas não são iguais.')).toBeDefined()
    expect(pedidos).toHaveLength(0)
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

  it('mostra o radar dos atributos no perfil e edita o cadastro passando pelos 4 passos', async () => {
    localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))
    const pedidos = simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfil },
      'GET /estados': { status: 200, corpo: [{ uf: 'SP', nome: 'São Paulo' }] },
      'GET /estados/SP/cidades': { status: 200, corpo: [{ id: 3550308, nome: 'São Paulo' }] },
      'PUT /contas/perfil/dados': { status: 200, corpo: perfil },
      'PUT /contas/perfil/pe': { status: 200, corpo: perfil },
      'PUT /contas/perfil/posicoes': { status: 200, corpo: perfil },
      'PUT /contas/perfil/atributos': { status: 200, corpo: perfil },
    })
    abrir('/perfil')

    expect(await screen.findByRole('img', { name: /Radar dos atributos: Velocidade 2/ })).toBeDefined()
    expect(screen.getByText(/10 de 15 pontos distribuídos/)).toBeDefined()
    expect(screen.getByText('Meia (MEI)')).toBeDefined()

    fireEvent.click(screen.getByRole('link', { name: 'Editar cadastro' }))
    await screen.findByRole('heading', { name: 'Seus dados e foto' })
    expect(screen.getByRole('link', { name: 'Voltar ao perfil' })).toBeDefined()
    clicar('Avançar')
    await screen.findByRole('heading', { name: 'Seu pé dominante' })
    clicar('Avançar')
    await screen.findByRole('heading', { name: 'Suas posições' })
    clicar('Avançar')
    await screen.findByRole('heading', { name: 'Seus atributos' })
    clicar('Salvar')

    expect((await screen.findByRole('status')).textContent).toContain('Cadastro atualizado')
    expect(await screen.findByRole('heading', { name: 'Meu perfil' })).toBeDefined()
    expect(pedidos.filter((pedido) => pedido.method === 'PUT')).toHaveLength(4)
  })

  it('manda para o login quem abre o perfil sem sessão', async () => {
    simularApi({})
    abrir('/perfil')

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined()
  })
})

describe('cadastro do jogador · passo 1', () => {
  const semDados = { ...perfil, cadastroCompleto: false, dados: null, peDominante: null, posicoes: null, atributos: null }
  const logado = () => localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))

  it.each(['/', '/perfil'])('trava: com o cadastro incompleto, %s leva ao passo 1', async (rota) => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: semDados } })
    abrir(rota)

    expect(await screen.findByRole('heading', { name: 'Seus dados e foto' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Jogador' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Voltar ao perfil' })).toBeNull()
  })

  it('pré-preenche o que já está salvo (conta antiga só com o nome)', async () => {
    logado()
    const soNome = { nome: 'Ana Souza', apelido: null, dataNascimento: null, celular: null, uf: null, cidadeId: null, cidade: null, nomeNaCarta: 'apelido' }
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: { ...semDados, dados: soNome } } })
    abrir('/')

    expect(await screen.findByRole('heading', { name: 'Seus dados e foto' })).toBeDefined()
    expect((screen.getByLabelText('Nome completo') as HTMLInputElement).value).toBe('Ana Souza')
    expect(screen.getByRole('button', { name: 'Ana' })).toBeDefined()
  })

  it('escolhe o nome na carta: a carta mostra só o escolhido e o PUT leva a escolha', async () => {
    logado()
    const pedidos = simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfil },
      'PUT /contas/perfil/dados': { status: 200, corpo: perfil },
    })
    abrir('/cadastro/dados')

    await screen.findByRole('button', { name: 'Avançar' })
    expect((screen.getByRole('radio', { name: 'Apelido' }) as HTMLInputElement).checked).toBe(true)
    expect(document.querySelector('.cartinha__nome-na-carta')!.textContent).toBe('Ana')
    fireEvent.click(screen.getByRole('radio', { name: 'Nome' }))
    expect(document.querySelector('.cartinha__nome-na-carta')!.textContent).toBe('Ana Souza')
    clicar('Avançar')

    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(true))
    const put = pedidos.find((pedido) => pedido.method === 'PUT')!
    expect((await put.json()).nomeNaCarta).toBe('nome')
  })

  it('sem apelido, a opção Apelido fica desabilitada e vale o nome', async () => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: perfil } })
    abrir('/cadastro/dados')

    await screen.findByRole('button', { name: 'Avançar' })
    preencher('Apelido (opcional)', '')

    expect((screen.getByRole('radio', { name: 'Apelido' }) as HTMLInputElement).disabled).toBe(true)
    expect((screen.getByRole('radio', { name: 'Nome' }) as HTMLInputElement).checked).toBe(true)
    expect(document.querySelector('.cartinha__nome-na-carta')!.textContent).toBe('Ana Souza')
  })

  it('mostra no campo o apelido que já é de outro jogador', async () => {
    logado()
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfil },
      'PUT /contas/perfil/dados': { status: 400, corpo: { title: 'Erro', errors: { apelido: ['Esse apelido já está em uso.'] } } },
    })
    abrir('/cadastro/dados')

    await screen.findByRole('button', { name: 'Avançar' })
    clicar('Avançar')

    expect(await screen.findByText('Esse apelido já está em uso.')).toBeDefined()
    expect(screen.getByLabelText('Apelido (opcional)').getAttribute('aria-invalid')).toBe('true')
  })

  it('mostra o erro de cada campo e não salva com campo obrigatório vazio', async () => {
    logado()
    const pedidos = simularApi({ 'GET /contas/perfil': { status: 200, corpo: semDados } })
    abrir('/cadastro/dados')

    await screen.findByRole('button', { name: 'Avançar' })
    clicar('Avançar')

    expect(screen.getByLabelText('Nome completo').getAttribute('aria-invalid')).toBe('true')
    expect(screen.getByText('Escolha a UF.')).toBeDefined()
    expect(screen.getByLabelText('Apelido (opcional)').getAttribute('aria-invalid')).toBe('false')
    expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(false)
  })

  it('filtra a cidade pela UF, salva o passo 1 e mostra o próximo passo', async () => {
    logado()
    const salvo = { ...semDados, dados: { ...dados, apelido: null, uf: 'MG', cidadeId: 3106200, cidade: 'Belo Horizonte' } }
    const pedidos = simularApi({
      'GET /contas/perfil': { status: 200, corpo: semDados },
      'GET /estados': { status: 200, corpo: [{ uf: 'MG', nome: 'Minas Gerais' }, { uf: 'SP', nome: 'São Paulo' }] },
      'GET /estados/MG/cidades': { status: 200, corpo: [{ id: 3106200, nome: 'Belo Horizonte' }, { id: 3106705, nome: 'Betim' }] },
      'PUT /contas/perfil/dados': { status: 200, corpo: salvo },
    })
    abrir('/cadastro/dados')

    await screen.findByLabelText('Nome completo')
    expect((screen.getByLabelText('Cidade') as HTMLInputElement).disabled).toBe(true)
    preencher('Nome completo', 'Ana Souza')
    preencher('Nascimento', '01011990')
    fireEvent.change(document.querySelector('.campo-data__calendario')!, { target: { value: '1995-05-20' } })
    expect((screen.getByLabelText('Nascimento') as HTMLInputElement).value).toBe('20/05/1995')
    expect(screen.getByRole('button', { name: 'Abrir o calendário' })).toBeDefined()
    preencher('Celular', '11987654321')
    await waitFor(() => expect(screen.getByLabelText('UF').getAttribute('placeholder')).toBe('Digite ou escolha'))
    preencher('UF', 'minas')
    fireEvent.keyDown(screen.getByLabelText('UF'), { key: 'Enter' })
    await waitFor(() => expect(screen.getByLabelText('Cidade').getAttribute('placeholder')).toBe('Digite para buscar'))
    preencher('Cidade', 'belo')
    expect(screen.getAllByRole('option').map((opcao) => opcao.textContent)).toEqual(['Belo Horizonte'])
    fireEvent.click(await screen.findByRole('option', { name: 'Belo Horizonte' }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Seu pé dominante' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Ana' })).toBeDefined()
    const put = pedidos.find((pedido) => pedido.method === 'PUT')!
    expect(await put.json()).toEqual({
      nome: 'Ana Souza', apelido: null, dataNascimento: '1995-05-20', celular: '11987654321', uf: 'MG', cidadeId: 3106200, nomeNaCarta: 'nome',
    })
  })
})

describe('cadastro do jogador · passo 2 (pé dominante)', () => {
  const semPe = { ...perfil, cadastroCompleto: false, peDominante: null, posicoes: null, atributos: null }
  const logado = () => localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))
  const avancar = () => screen.getByRole('button', { name: 'Avançar' }) as HTMLButtonElement

  it.each(['/perfil', '/cadastro/posicoes'])('trava: sem o pé, %s leva ao passo 2', async (rota) => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: semPe } })
    abrir(rota)

    expect(await screen.findByRole('heading', { name: 'Seu pé dominante' })).toBeDefined()
    expect(screen.getByText('Passo 2 de 4')).toBeDefined()
  })

  it('só avança com um pé escolhido, salva e segue para as posições', async () => {
    logado()
    const pedidos = simularApi({
      'GET /contas/perfil': { status: 200, corpo: semPe },
      'PUT /contas/perfil/pe': { status: 200, corpo: { ...semPe, peDominante: 'esquerdo' } },
    })
    abrir('/cadastro/pe')

    await screen.findByRole('heading', { name: 'Seu pé dominante' })
    expect(avancar().disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: /^Destro/ }))
    fireEvent.click(screen.getByRole('button', { name: /^Canhoto/ }))
    expect(screen.getByRole('button', { name: /^Canhoto/ }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: /^Destro/ }).getAttribute('aria-pressed')).toBe('false')
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Suas posições' })).toBeDefined()
    const put = pedidos.find((pedido) => pedido.method === 'PUT')!
    expect(await put.json()).toEqual({ peDominante: 'esquerdo' })
  })

  it('vem pré-preenchido com o pé salvo e volta ao passo 1', async () => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: { ...semPe, peDominante: 'ambidestro' } } })
    abrir('/cadastro/pe')

    await screen.findByRole('heading', { name: 'Seu pé dominante' })
    expect(screen.getByRole('button', { name: /^Ambidestro/ }).getAttribute('aria-pressed')).toBe('true')
    expect(avancar().disabled).toBe(false)
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }))
    expect(await screen.findByRole('heading', { name: 'Seus dados e foto' })).toBeDefined()
  })
})

describe('cadastro do jogador · passos 3 e 4', () => {
  const comDados = { ...perfil, cadastroCompleto: false, posicoes: null, atributos: null }
  const logado = () => localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))

  it.each(['/perfil', '/cadastro/atributos'])('trava: sem as posições, %s leva ao passo 3', async (rota) => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: comDados } })
    abrir(rota)

    expect(await screen.findByRole('heading', { name: 'Suas posições' })).toBeDefined()
  })

  const cartao = (nome: RegExp) => screen.getByRole('button', { name: nome })
  const avancar = () => screen.getByRole('button', { name: 'Avançar' }) as HTMLButtonElement

  it('primeiro toque é a principal, o segundo a secundária, e o redefinir desfaz a última escolha', async () => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: comDados } })
    abrir('/cadastro/posicoes')

    await screen.findByRole('heading', { name: 'Suas posições' })
    expect(avancar().disabled).toBe(true)
    expect(screen.queryByRole('button', { name: /Redefinir/ })).toBeNull()

    fireEvent.click(cartao(/^Meia/))
    expect(cartao(/^Meia/).getAttribute('aria-pressed')).toBe('true')
    expect(cartao(/^Meia/).textContent).toContain('Principal')
    expect(avancar().disabled).toBe(false)

    fireEvent.click(cartao(/^Ala/))
    expect(cartao(/^Ala/).textContent).toContain('Secundária')
    clicar('Redefinir posição secundária')
    expect(cartao(/^Ala/).getAttribute('aria-pressed')).toBe('false')
    expect(cartao(/^Meia/).getAttribute('aria-pressed')).toBe('true')

    clicar('Redefinir posição principal')
    expect(cartao(/^Meia/).getAttribute('aria-pressed')).toBe('false')
    expect(avancar().disabled).toBe(true)
  })

  it('avança das posições aos atributos, não deixa passar de 5 nem de 15 pontos e conclui com a notificação verde', async () => {
    logado()
    const comPosicoes = { ...comDados, posicoes: { principal: 'MEI', secundaria: 'ATA' } }
    const pedidos = simularApi({
      'GET /contas/perfil': { status: 200, corpo: comDados },
      'PUT /contas/perfil/posicoes': { status: 200, corpo: comPosicoes },
      'PUT /contas/perfil/atributos': { status: 200, corpo: perfil },
    })
    abrir('/cadastro/posicoes')

    await screen.findByRole('heading', { name: 'Suas posições' })
    fireEvent.click(cartao(/^Meia/))
    fireEvent.click(cartao(/^Atacante/))
    clicar('Avançar')
    expect(await screen.findByRole('heading', { name: 'Seus atributos' })).toBeDefined()

    const dar = (rotulo: string, vezes: number) => {
      for (let i = 0; i < vezes; i++) fireEvent.click(screen.getByRole('button', { name: `Dar ponto a ${rotulo}` }))
    }
    dar('Velocidade', 7)
    dar('Chute', 5)
    dar('Passe', 4)
    clicar('Tirar ponto de Passe')
    dar('Drible', 3)
    expect(screen.getByLabelText('Velocidade: 5 de 5')).toBeDefined()
    expect(screen.getByLabelText('Drible: 2 de 5')).toBeDefined()
    expect((screen.getByRole('button', { name: 'Dar ponto a Fôlego' }) as HTMLButtonElement).disabled).toBe(true)
    expect(screen.getByRole('img', { name: /Fôlego 1/ })).toBeDefined()
    expect(screen.getByText('+2 PAS, +1 DRI, +1 FOL')).toBeDefined()
    clicar('Concluir cadastro')

    expect((await screen.findByRole('status')).textContent).toContain('Dados salvos com sucesso.')
    expect(await screen.findByRole('heading', { name: 'Meus jogos', level: 1 })).toBeDefined()
    const corpos = await Promise.all(pedidos.filter((pedido) => pedido.method === 'PUT').map((pedido) => pedido.json()))
    expect(corpos).toEqual([
      { principal: 'MEI', secundaria: 'ATA' },
      { velocidade: 5, chute: 5, passe: 3, drible: 2, defesa: 0, fisico: 0, folego: 0 },
    ])
  })

  it('com erro ao salvar, fica no passo e mostra a notificação vermelha', async () => {
    logado()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: comDados }, 'PUT /contas/perfil/posicoes': { status: 500 } })
    abrir('/cadastro/posicoes')

    await screen.findByRole('heading', { name: 'Suas posições' })
    fireEvent.click(cartao(/^Goleiro/))
    clicar('Avançar')

    expect((await screen.findByRole('alert')).textContent).toContain('Erro no processo de cadastro')
    expect(screen.getByRole('heading', { name: 'Suas posições' })).toBeDefined()
  })
})

describe('sessão de 1 hora renovada a cada uso', () => {
  const sessaoSalva = () => JSON.parse(localStorage.getItem('futmoleque.sessao') ?? 'null') as { token: string; expiraEm: string } | null
  const logado = () => localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))
  const daquiAUmaHora = new Date(Date.now() + 3_600_000).toISOString()

  it('troca o token salvo pelo renovado que vem na resposta', async () => {
    logado()
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfil, cabecalhos: { 'X-Token-Renovado': 'jwt-renovado', 'X-Token-Expira-Em': daquiAUmaHora } },
    })
    abrir('/')

    await screen.findByRole('heading', { name: 'Meus jogos', level: 1 })
    expect(sessaoSalva()).toEqual({ token: 'jwt-renovado', expiraEm: daquiAUmaHora })
  })

  it('com a sessão vencida (401), apaga o token e leva para entrar', async () => {
    logado()
    const semPe = { ...perfil, cadastroCompleto: false, peDominante: null, posicoes: null, atributos: null }
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: semPe },
      'PUT /contas/perfil/pe': { status: 401 },
    })
    abrir('/cadastro/pe')

    await screen.findByRole('heading', { name: 'Seu pé dominante' })
    fireEvent.click(screen.getByRole('button', { name: /^Destro/ }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined()
    expect(sessaoSalva()).toBeNull()
  })

  it('senha errada no login (401) não mexe em sessão nenhuma', async () => {
    simularApi({ 'POST /contas/login': { status: 401, corpo: { status: 401, detail: 'E-mail ou senha incorretos.' } } })
    abrir('/entrar')

    entrarComo('ana@exemplo.com', 'senha123')

    expect((await screen.findByRole('alert')).textContent).toBe('E-mail ou senha incorretos.')
  })
})
