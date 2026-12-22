import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { fichaDoJogo, formatoDoJogo } from './detalhes.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const rotaDoJogo = `/jogos/${jogoDoMensal.id}`

const jogo = {
  id: jogoDoMensal.id,
  mensalId: jogoDoMensal.mensalId,
  nomeDoMensal: 'Pelada de Domingo',
  tipo: 'mensal',
  dados: dadosDoJogo,
  inicio: '2026-12-20T09:00:00-03:00',
  fim: '2026-12-20T11:00:00-03:00',
  situacao: 'agendado',
  souOrganizador: false,
  souAdministrador: false,
  encerradoEm: null,
  avaliacao: { fase: 'aguardando', terminaEm: null, publicadaEm: null },
  codigoConvite: null,
  minhaPresenca: { resposta: 'pendente', posicaoNaEspera: null },
  jogadores: [
    { id: 'u1', nome: 'Ana', posicao: 'MEI', origem: 'organizador', resposta: 'vou', posicaoNaEspera: null, administrador: true },
    { id: 'u2', nome: 'Bruno', posicao: 'GOL', origem: 'mensalista', resposta: 'vou', posicaoNaEspera: null, administrador: false },
    { id: 'u3', nome: 'Caio', posicao: 'ATA', origem: 'convidado', resposta: 'vou', posicaoNaEspera: 2, administrador: false },
    { id: 'u4', nome: 'Duda', posicao: null, origem: 'mensalista', resposta: 'vou', posicaoNaEspera: 1, administrador: false },
    { id: 'u5', nome: 'Edu', posicao: 'ZAG', origem: 'mensalista', resposta: 'naoVou', posicaoNaEspera: null, administrador: false },
    { id: 'u6', nome: 'Fábio', posicao: 'ALA', origem: 'convidado', resposta: 'pendente', posicaoNaEspera: null, administrador: false },
  ],
}

const comoAdmin = { ...jogo, souAdministrador: true }
const avulsoSolto = { ...comoAdmin, mensalId: null, nomeDoMensal: null, tipo: 'avulso', souOrganizador: true, codigoConvite: 'PDA-7K3Q' }

const abrirJogo = (corpo: object, extras = {}, aba = '') => {
  logar()
  const pedidos = simularApi({ ...perfil, [`GET ${rotaDoJogo}`]: { status: 200, corpo }, ...extras })
  abrir(aba ? `${rotaDoJogo}?aba=${aba}` : rotaDoJogo)
  return pedidos
}

const lista = (nome: string) => screen.getByRole('region', { name: nome })
const minhaChave = () => screen.getByRole('switch', { name: 'Vou jogar' })
const chave = (nome: string) => screen.getByRole('switch', { name: `Presença de ${nome}` })
const pedidoPara = (pedidos: Request[], metodo: string, fim: string) => pedidos.find((pedido) => pedido.method === metodo && new URL(pedido.url).pathname.endsWith(fim))
/** Espera o botão aparecer e devolve o nome dele, para o clicar(). */
const nomeDoBotao = async (nome: string) => (await screen.findByRole('button', { name: nome }), nome)

describe('página do jogo', () => {
  // Véspera do jogo de exemplo (20/12 às 09:00): presença aberta.
  beforeEach(() => congelarRelogio())

  it('Info mostra os dados do jogo; Jogadores, as listas sem controles para quem não é admin', async () => {
    abrirJogo(jogo)

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Info' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Domingo, 20/12 · 09:00 às 11:00')).toBeDefined()
    expect(screen.getByText('6x6 · Society')).toBeDefined()
    expect(screen.getByText(/R\$\s25,00/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'Pelada de Domingo' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}`)
    expect(screen.getByText('Você ainda não respondeu')).toBeDefined()
    expect(screen.getByText('2 de 14 vagas preenchidas')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Cancelar jogo' })).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /Jogadores/ }))

    expect(within(lista('Confirmados')).getByText('2 de 14 vagas')).toBeDefined()
    expect(within(lista('Confirmados')).getByText('Organizador')).toBeDefined()
    expect(within(lista('Confirmados')).getByText('Goleiro')).toBeDefined()
    const espera = within(lista('Na espera')).getAllByRole('listitem')
    expect(espera.map((item) => item.querySelector('strong')?.textContent)).toEqual(['1º · Duda', '2º · Caio'])
    expect(within(lista('Não vão')).getByText('Edu')).toBeDefined()
    expect(within(lista('Sem resposta')).getByText('Fábio')).toBeDefined()

    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.queryByRole('button', { name: /Mais ações/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Convidar' })).toBeNull()
    expect(screen.queryByRole('switch', { name: 'Vou jogar' })).toBeNull()
  })

  it('abas pelo teclado (setas, Home e End) e a aba vinda da URL', async () => {
    abrirJogo(jogo, {}, 'estatisticas')

    const estatisticas = await screen.findByRole('tab', { name: 'Estatísticas' })
    expect(estatisticas.getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(estatisticas.id)

    fireEvent.keyDown(estatisticas, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Info' }).getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Info' }))
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: /Jogadores/ }).getAttribute('aria-selected')).toBe('true')
    expect(lista('Confirmados')).toBeDefined()
    fireEvent.keyDown(document.activeElement!, { key: 'Home' })
    expect(screen.getByRole('tab', { name: 'Info' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(document.activeElement!, { key: 'End' })
    expect(estatisticas.getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('tab', { name: 'Info' }).tabIndex).toBe(-1)
  })

  it('sem resposta: chave desligada; ligar manda Vou para a API', async () => {
    const pedidos = abrirJogo(jogo, { [`PUT ${rotaDoJogo}/presenca`]: { status: 200, corpo: jogo } })

    expect(await screen.findByRole('button', { name: 'Avisar que não vou' })).toBeDefined()
    expect(minhaChave().getAttribute('aria-checked')).toBe('false')
    fireEvent.click(minhaChave())

    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/presenca')).toBeDefined())
    expect(new URL(pedidoPara(pedidos, 'PUT', '/presenca')!.url).pathname).toBe(`${rotaDoJogo}/presenca`)
    expect(await pedidoPara(pedidos, 'PUT', '/presenca')!.json()).toEqual({ resposta: 'vou' })
  })

  it('dentro do jogo a chave fica ligada, sem botões; desligar manda Não vou', async () => {
    const pedidos = abrirJogo({ ...jogo, minhaPresenca: { resposta: 'vou', posicaoNaEspera: null } }, { [`PUT ${rotaDoJogo}/presenca`]: { status: 200, corpo: jogo } })

    expect(await screen.findByText('Você está dentro')).toBeDefined()
    expect(minhaChave().getAttribute('aria-checked')).toBe('true')
    expect(screen.queryByRole('button', { name: /vou/i })).toBeNull()
    fireEvent.click(minhaChave())
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/presenca')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/presenca')!.json()).toEqual({ resposta: 'naoVou' })
  })

  it('fora do jogo mostra "Você não vai" e a chave desligada', async () => {
    abrirJogo({ ...jogo, minhaPresenca: { resposta: 'naoVou', posicaoNaEspera: null } })
    expect(await screen.findByText('Você não vai')).toBeDefined()
    expect(minhaChave().getAttribute('aria-checked')).toBe('false')
    expect(screen.queryByRole('button', { name: /não vou/i })).toBeNull()
  })

  it('na espera mostra a posição e a chave ligada', async () => {
    abrirJogo({ ...jogo, minhaPresenca: { resposta: 'vou', posicaoNaEspera: 2 } })
    expect(await screen.findByText('Você está na espera (2º)')).toBeDefined()
    expect(minhaChave().getAttribute('aria-checked')).toBe('true')
  })

  it('com o jogo já começado (409), mostra a mensagem da API', async () => {
    abrirJogo(jogo, { [`PUT ${rotaDoJogo}/presenca`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já começou.' } } })

    fireEvent.click(await screen.findByRole('button', { name: 'Avisar que não vou' }))

    expect((await screen.findByRole('alert')).textContent).toContain('O jogo já começou.')
  })

  it('admin: a chave mostra o estado de cada um e chama a rota certa', async () => {
    const pedidos = abrirJogo(
      comoAdmin,
      {
        [`PUT ${rotaDoJogo}/jogadores/u2/presenca`]: { status: 200, corpo: comoAdmin },
        [`PUT ${rotaDoJogo}/jogadores/u6/presenca`]: { status: 200, corpo: comoAdmin },
      },
      'jogadores',
    )

    expect((await screen.findByRole('switch', { name: 'Presença de Bruno' })).getAttribute('aria-checked')).toBe('true')
    expect(chave('Caio').getAttribute('aria-checked')).toBe('true')
    expect(chave('Edu').getAttribute('aria-checked')).toBe('false')
    expect(chave('Fábio').getAttribute('aria-checked')).toBe('false')
    expect(within(lista('Confirmados')).queryByRole('button', { name: /vai$/ })).toBeNull()

    fireEvent.click(chave('Bruno'))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/jogadores/u2/presenca')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/jogadores/u2/presenca')!.json()).toEqual({ resposta: 'naoVou' })

    await waitFor(() => expect(chave('Fábio').hasAttribute('disabled')).toBe(false))
    fireEvent.click(chave('Fábio'))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/jogadores/u6/presenca')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/jogadores/u6/presenca')!.json()).toEqual({ resposta: 'vou' })
  })

  it('admin: remover pede confirmação; o organizador não tem menu', async () => {
    const pedidos = abrirJogo(comoAdmin, { [`DELETE ${rotaDoJogo}/jogadores/u2`]: { status: 204 } }, 'jogadores')

    expect(await screen.findByRole('button', { name: 'Mais ações para Bruno' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Mais ações para Ana' })).toBeNull()

    clicar('Mais ações para Bruno')
    fireEvent.click(screen.getByRole('menuitem', { name: 'Remover do jogo' }))
    expect(screen.getByText('Remover Bruno do jogo?')).toBeDefined()
    expect(pedidoPara(pedidos, 'DELETE', '/jogadores/u2')).toBeUndefined()
    clicar('Sim, remover')

    await waitFor(() => expect(pedidoPara(pedidos, 'DELETE', '/jogadores/u2')).toBeDefined())
    expect(await screen.findByText('Jogador removido')).toBeDefined()
  })

  it('jogo do mensal: os admins são do mensal (menu e barra levam ao mensal)', async () => {
    abrirJogo(comoAdmin, {}, 'jogadores')

    clicar(await nomeDoBotao('Mais ações para Bruno'))
    expect(screen.getByRole('menuitem', { name: 'Admins do mensal' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}`)
    expect(screen.getByRole('link', { name: 'Admins do mensal' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}`)
    expect(screen.queryByRole('button', { name: 'Selecionar admins' })).toBeNull()
  })

  it('avulso solto: Tornar admin pelo menu e Selecionar admins com o organizador travado', async () => {
    const pedidos = abrirJogo(avulsoSolto, { [`PUT ${rotaDoJogo}/administradores`]: { status: 200, corpo: avulsoSolto } }, 'jogadores')

    clicar(await nomeDoBotao('Mais ações para Bruno'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Tornar admin' }))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/administradores')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/administradores')!.json()).toEqual({ usuarioIds: ['u2'] })

    fireEvent.click(await screen.findByRole('button', { name: 'Selecionar admins' }))
    const ana = screen.getByRole('checkbox', { name: /Ana/ }) as HTMLInputElement
    expect(ana.checked && ana.disabled).toBe(true)
    fireEvent.click(screen.getByRole('checkbox', { name: /Edu/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Fábio/ }))
    clicar('Salvar admins')
    await waitFor(() => expect(pedidos.filter((pedido) => pedido.url.endsWith('/administradores'))).toHaveLength(2))
    expect(await pedidos.filter((pedido) => pedido.url.endsWith('/administradores'))[1].json()).toEqual({ usuarioIds: ['u5', 'u6'] })
  })

  it('Convidar: busca a partir de 3 letras e adiciona; 409 aparece no painel', async () => {
    const encontrados = [
      { usuarioId: 'u9', nome: 'Carlão', nomeCompleto: 'Carlos Souza', posicao: 'VOL' },
      { usuarioId: 'u3', nome: 'Caio', nomeCompleto: 'Caio Lima', posicao: 'ATA' },
    ]
    const pedidos = abrirJogo(
      comoAdmin,
      {
        'GET /jogadores': { status: 200, corpo: encontrados },
        [`POST ${rotaDoJogo}/jogadores`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já terminou.' } },
      },
      'jogadores',
    )

    clicar(await nomeDoBotao('Convidar'))
    expect(screen.getByText('O link de convite do mensal fica na página do mensal.')).toBeDefined()
    preencher('Buscar por apelido ou nome', 'Ca')
    expect(screen.getByText('A busca começa com 3 letras.')).toBeDefined()
    await new Promise((pronto) => setTimeout(pronto, 400))
    expect(pedidos.some((pedido) => pedido.url.includes('/jogadores?'))).toBe(false)

    preencher('Buscar por apelido ou nome', 'Car')
    expect(await screen.findByText('Carlos Souza · Volante')).toBeDefined()
    expect(new URL(pedidos.find((pedido) => pedido.url.includes('/jogadores?'))!.url).searchParams.get('busca')).toBe('Car')
    expect(screen.getByRole('button', { name: 'Caio já está' }).hasAttribute('disabled')).toBe(true)

    clicar('Adicionar Carlão')
    expect((await screen.findByRole('alert')).textContent).toContain('Não dá mais para adicionar')
    expect(await pedidoPara(pedidos, 'POST', '/jogadores')!.json()).toEqual({ usuarioId: 'u9' })
  })

  it('avulso solto: Convidar mostra o link, compartilha e gera um código novo', async () => {
    const copiar = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText: copiar } })
    const pedidos = abrirJogo(avulsoSolto, { [`POST ${rotaDoJogo}/convite`]: { status: 200, corpo: { codigo: 'NOV-0001' } } }, 'jogadores')

    clicar(await nomeDoBotao('Convidar'))
    expect(screen.getByText('PDA-7K3Q')).toBeDefined()
    expect(screen.getByText(/o link anterior deixa de valer/)).toBeDefined()
    clicar('Compartilhar link de convite')
    await waitFor(() => expect(copiar).toHaveBeenCalledWith(`${window.location.origin}/convite/PDA-7K3Q`))
    expect(await screen.findByRole('button', { name: 'Link copiado!' })).toBeDefined()

    clicar('Gerar código novo')
    expect(await screen.findByText('Código novo gerado')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/convite'))).toBe(true)
  })

  it('admin edita e cancela com confirmação na aba Info', async () => {
    const pedidos = abrirJogo(comoAdmin, { [`POST ${rotaDoJogo}/cancelar`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já foi cancelado.' } } })

    expect((await screen.findByRole('link', { name: 'Editar' })).getAttribute('href')).toBe(`${rotaDoJogo}/editar`)
    clicar('Cancelar jogo')
    expect(pedidos.some((pedido) => pedido.url.endsWith('/cancelar'))).toBe(false)
    clicar('Sim, cancelar')

    expect((await screen.findByRole('alert')).textContent).toContain('O jogo já foi cancelado.')
  })

  it('cancelar dá certo: as ações saem da tela e o aviso aparece mesmo assim', async () => {
    const cancelado = { ...comoAdmin, situacao: 'cancelado' }
    abrirJogo(comoAdmin, { [`POST ${rotaDoJogo}/cancelar`]: { status: 200, corpo: cancelado } })
    fireEvent.click(await screen.findByRole('button', { name: 'Cancelar jogo' }))

    // Depois de cancelar, a API devolve o jogo cancelado.
    const anterior = globalThis.fetch
    globalThis.fetch = (async (pedido: Request) =>
      pedido.method === 'GET' && new URL(pedido.url).pathname === rotaDoJogo ? Response.json(cancelado) : anterior(pedido)) as typeof fetch
    clicar('Sim, cancelar')

    expect(await screen.findByText('Os jogadores já veem o jogo como cancelado.')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Cancelar jogo' })).toBeNull()
  })

  it('no dia do jogo mostra "Começa em" e ainda deixa responder', async () => {
    congelarRelogio('2026-12-20T06:50:00-03:00')
    abrirJogo(jogo)

    expect(await screen.findByText('Começa em 2 h 10 min')).toBeDefined()
    expect(minhaChave()).toBeDefined()
  })

  it('em andamento: AO VIVO sem a minha presença; o admin ainda ajusta a lista', async () => {
    congelarRelogio('2026-12-20T10:35:30-03:00')
    abrirJogo(avulsoSolto)

    const relogio = await screen.findByRole('timer', { name: 'Tempo de jogo' })
    expect(relogio.textContent).toContain('AO VIVO')
    expect(relogio.textContent).toContain('95:30')
    expect(relogio.textContent).toContain('faltam 25 min · fim às 11:00')
    expect(screen.getByRole('progressbar', { name: 'Andamento do jogo' })).toBeDefined()
    expect(screen.queryByRole('switch', { name: 'Vou jogar' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cancelar jogo' })).toBeNull()

    fireEvent.click(screen.getByRole('tab', { name: /Jogadores/ }))
    expect(chave('Bruno')).toBeDefined()
    clicar('Convidar')
    expect(screen.queryByText('PDA-7K3Q')).toBeNull()
  })

  it('depois do fim mostra Encerrado e a lista congela', async () => {
    congelarRelogio('2026-12-20T11:00:00-03:00')
    abrirJogo(comoAdmin)

    expect(await screen.findByText('Encerrado')).toBeDefined()
    expect(screen.getByText('Terminou às 11:00')).toBeDefined()
    expect(screen.queryByRole('switch', { name: 'Vou jogar' })).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /Jogadores/ }))
    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Convidar' })).toBeNull()
  })

  it('Estatísticas antes do jogo: o vazio, sem chamar a API', async () => {
    const pedidos = abrirJogo(jogo, {}, 'estatisticas')
    expect(await screen.findByText(/As estatísticas aparecem quando a bola rolar/)).toBeDefined()
    expect(pedidos.some((pedido) => pedido.url.endsWith('/estatisticas'))).toBe(false)
  })

  it('Estatísticas durante o jogo: a súmula só para ler', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    const sumula = [{ usuarioId: 'u2', nome: 'Bruno', posicao: 'GOL', gols: 0, assistencias: 1, defesas: 7, desarmes: 2, avaliou: false }]
    abrirJogo(jogo, { [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: sumula } }, 'estatisticas')

    const linha = (await screen.findByText('Bruno')).closest('tr')!
    expect([...linha.querySelectorAll('td')].map((celula) => celula.textContent)).toEqual(['0', '1', '7', '2'])
    expect(screen.getByRole('columnheader', { name: 'DEF' })).toBeDefined()
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it('jogo cancelado mostra o aviso e nenhuma ação', async () => {
    abrirJogo({ ...comoAdmin, situacao: 'cancelado' })

    expect(await screen.findByText('Jogo cancelado')).toBeDefined()
    const info = screen.getByRole('tabpanel')
    expect(within(info).queryByRole('button', { name: /Vou|Cancelar|Compartilhar/ })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Editar' })).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /Jogadores/ }))
    expect(screen.queryByRole('switch')).toBeNull()
  })

  it('404 avisa que o jogo não existe ou que você não participa dele', async () => {
    logar()
    simularApi({ ...perfil, [`GET ${rotaDoJogo}`]: { status: 404 } })
    abrir(rotaDoJogo)

    expect((await screen.findByRole('alert')).textContent).toContain('Jogo não encontrado ou você não participa dele.')
  })
})

const previa = {
  codigo: 'PDA-7K3Q',
  tipo: 'mensal',
  id: jogo.mensalId,
  nome: 'Pelada de Domingo',
  local: 'Final 614',
  organizador: 'Ana',
  diaDaSemana: 'domingo',
  horarioInicio: '09:00',
  inicio: null,
  participantes: 12,
  jaParticipo: false,
}

describe('convite', () => {
  it('mostra a prévia e, ao entrar, leva ao mensal', async () => {
    logar()
    localStorage.setItem('futmoleque.convite', 'PDA-7K3Q')
    const pedidos = simularApi({
      ...perfil,
      'GET /convites/PDA-7K3Q': { status: 200, corpo: previa },
      'POST /convites/PDA-7K3Q/entrar': { status: 200, corpo: { tipo: 'mensal', id: jogo.mensalId } },
      [`GET /mensais/${jogo.mensalId}`]: { status: 501 },
    })
    abrir('/convite/PDA-7K3Q')

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo' })).toBeDefined()
    expect(screen.getByText('Todo domingo · 09:00')).toBeDefined()
    expect(screen.getByText('Organizador: Ana')).toBeDefined()
    expect(screen.getByText('12 participantes')).toBeDefined()
    expect(localStorage.getItem('futmoleque.convite')).toBeNull()

    clicar('Entrar no mensal')

    expect(await screen.findByText('Você entrou')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/convites/PDA-7K3Q/entrar'))).toBe(true)
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Entrar no mensal' })).toBeNull())
  })

  it('avulso em que já participo mostra a data e o botão Abrir', async () => {
    logar()
    const avulso = { ...previa, tipo: 'avulso', id: jogo.id, diaDaSemana: null, horarioInicio: null, inicio: '2026-12-26T19:30:00-03:00', jaParticipo: true }
    simularApi({ ...perfil, 'GET /convites/PDA-7K3Q': { status: 200, corpo: avulso } })
    abrir('/convite/PDA-7K3Q')

    expect(await screen.findByText('Sábado, 26/12 · 19:30')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe(`/jogos/${jogo.id}`)
  })

  it('código que não existe mostra o aviso', async () => {
    logar()
    simularApi({ ...perfil, 'GET /convites/XXX-0000': { status: 404 } })
    abrir('/convite/XXX-0000')

    expect((await screen.findByRole('alert')).textContent).toContain('Convite inválido ou trocado pelo organizador')
  })

  it('sem sessão, vai ao login e guarda o convite para depois do cadastro', async () => {
    simularApi({})
    abrir('/convite/PDA-7K3Q')

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined()
    expect(localStorage.getItem('futmoleque.convite')).toBe('PDA-7K3Q')
  })

  it('o início logado leva ao convite guardado', async () => {
    logar()
    localStorage.setItem('futmoleque.convite', 'PDA-7K3Q')
    simularApi({ ...perfil, 'GET /convites/PDA-7K3Q': { status: 200, corpo: previa } })
    abrir('/')

    expect(await screen.findByRole('button', { name: 'Entrar no mensal' })).toBeDefined()
    expect(localStorage.getItem('futmoleque.convite')).toBeNull()
  })
})

describe('detalhes do jogo', () => {
  it('monta o formato e a ficha só com o que foi preenchido', () => {
    expect(formatoDoJogo(dadosDoJogo as never)).toBe('6x6 · Society')
    const semExtras = { ...dadosDoJogo, precoAvulso: null, intensidade: null }
    expect(fichaDoJogo(semExtras as never).map(([rotulo]) => rotulo)).toEqual(['Formato', 'Duração', 'Vagas'])
  })
})
