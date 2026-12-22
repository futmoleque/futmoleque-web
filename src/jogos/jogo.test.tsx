import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogador, jogoCompleto, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { fichaDoJogo, formatoDoJogo } from './detalhes.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const rotaDoJogo = `/jogos/${jogoDoMensal.id}`

const jogo = {
  ...jogoCompleto,
  jogadores: [
    ...jogoCompleto.jogadores,
    jogador('u3', 'Caio', { posicao: 'ATA', origem: 'convidado', posicaoNaEspera: 2 }),
    jogador('u4', 'Duda', { posicao: null, posicaoNaEspera: 1 }),
    jogador('u5', 'Edu', { posicao: 'ZAG', resposta: 'naoVou' }),
    jogador('u6', 'Fábio', { posicao: 'ALA', origem: 'convidado', resposta: 'pendente' }),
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
const minhaPresenca = (rotulo: string) => screen.findByRole('button', { name: `Sua presença: ${rotulo}` })
/** Abre a folha da minha presença e toca na opção. */
const responder = async (atual: string, opcao: RegExp) => {
  fireEvent.click(await minhaPresenca(atual))
  fireEvent.click(within(screen.getByRole('dialog', { name: 'Sua presença' })).getByRole('button', { name: opcao }))
}
const chave = (nome: string) => screen.getByRole('switch', { name: `Presença de ${nome}` })
const pedidoPara = (pedidos: Request[], metodo: string, fim: string) => pedidos.find((pedido) => pedido.method === metodo && new URL(pedido.url).pathname.endsWith(fim))
/** Espera o botão aparecer e devolve o nome dele, para o clicar(). */
const nomeDoBotao = async (nome: string) => (await screen.findByRole('button', { name: nome }), nome)

describe('página do jogo', () => {
  // Véspera do jogo de exemplo (20/12 às 09:00): presença aberta.
  beforeEach(() => congelarRelogio())

  it('apelido comprido quebra a linha depois do "_", sem perder nenhuma letra', async () => {
    abrirJogo({ ...jogo, jogadores: [jogador('u9', 'Nando_Capita_Do_Time')] }, {}, 'jogadores')

    const nome = await screen.findByText('Nando_Capita_Do_Time')
    expect(nome.querySelectorAll('wbr')).toHaveLength(3)
  })

  it('Info mostra o jogo, a lotação, o organizador e a ficha; Jogadores, as listas sem controles para quem não é admin', async () => {
    abrirJogo(jogo)

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Info' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('Domingo, 20 de dez.')).toBeDefined()
    expect(screen.getByText('09:00 às 11:00')).toBeDefined()
    expect(screen.getByText('21h00 para marcar estatísticas...')).toBeDefined()
    expect(screen.getByText('6x6')).toBeDefined()
    expect(screen.getByText('Society')).toBeDefined()
    expect(screen.getByText(/R\$\s25,00/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'Grupo mensal' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}`)
    expect(screen.getByText('2 confirmados')).toBeDefined()
    expect(screen.getByText('12 vagas restantes')).toBeDefined()
    expect(screen.getByText('Nenhuma avaliação sobre este organizador')).toBeDefined()
    expect(screen.queryByRole('button', { name: /Mais ações/ })).toBeNull()

    clicar('Ver jogadores confirmados')

    expect(screen.getByRole('tab', { name: 'Jogadores' }).getAttribute('aria-selected')).toBe('true')
    expect(within(lista('Dentro')).getByRole('heading', { name: '2 Dentro' })).toBeDefined()
    expect(within(lista('Dentro')).getByText(/Organizador/)).toBeDefined()
    expect(within(lista('Dentro')).getByText('GOL')).toBeDefined()
    const espera = within(lista('Lista de espera')).getAllByRole('listitem')
    expect(espera.map((item) => item.querySelector('strong')?.textContent)).toEqual(['1º · Duda', '2º · Caio'])
    expect(within(lista('Fora')).getByText('Edu')).toBeDefined()
    expect(within(lista('Convidado')).getByText('Fábio')).toBeDefined()

    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.queryByRole('button', { name: /Mais ações|Remover/ })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Convidar jogadores' })).toBeNull()
  })

  it('"Saiba mais" explica o pós-jogo numa folha que fecha no X', async () => {
    abrirJogo(jogo)
    clicar(await nomeDoBotao('Saiba mais'))

    expect(within(screen.getByRole('dialog', { name: 'Estatísticas e avaliação' })).getByText(/tem 24 horas/)).toBeDefined()
    clicar('Fechar: Estatísticas e avaliação')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('as avaliações do organizador abrem numa folha, sem o nome de quem escreveu', async () => {
    const opinioes = { positivas: 2, negativas: 1, comentarios: [{ positiva: true, comentario: 'Bem organizado.', jogo: 'Pelada de Domingo', data: '2026-12-13' }] }
    abrirJogo({ ...jogo, organizador: { ...jogo.organizador, avaliacoes: 3 } }, { [`GET ${rotaDoJogo}/organizador/avaliacoes`]: { status: 200, corpo: opinioes } })

    clicar(await nomeDoBotao('Ver 3 avaliações sobre este organizador'))

    expect(await screen.findByText('Bem organizado.')).toBeDefined()
    expect(screen.getByText('Pelada de Domingo · 13/12/2026')).toBeDefined()
    expect(within(screen.getByRole('list', { name: 'Resumo' })).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['2 positivas', '1 negativa'])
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
    expect(lista('Dentro')).toBeDefined()
    fireEvent.keyDown(document.activeElement!, { key: 'Home' })
    expect(screen.getByRole('tab', { name: 'Info' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(document.activeElement!, { key: 'End' })
    expect(estatisticas.getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('tab', { name: 'Info' }).tabIndex).toBe(-1)
  })

  it('sem resposta: "Responder" abre a folha e Dentro manda Vou para a API', async () => {
    const pedidos = abrirJogo(jogo, { [`PUT ${rotaDoJogo}/presenca`]: { status: 200, corpo: jogo } })

    await responder('Responder', /^Dentro/)

    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/presenca')).toBeDefined())
    expect(new URL(pedidoPara(pedidos, 'PUT', '/presenca')!.url).pathname).toBe(`${rotaDoJogo}/presenca`)
    expect(await pedidoPara(pedidos, 'PUT', '/presenca')!.json()).toEqual({ resposta: 'vou' })
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('dentro do jogo: a opção atual vem marcada; Fora manda Não vou', async () => {
    const pedidos = abrirJogo({ ...jogo, minhaPresenca: { resposta: 'vou', posicaoNaEspera: null } }, { [`PUT ${rotaDoJogo}/presenca`]: { status: 200, corpo: jogo } })

    fireEvent.click(await minhaPresenca('Dentro'))
    expect(screen.getByRole('button', { name: /^Dentro/, pressed: true })).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: /^Fora/, pressed: false }))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/presenca')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/presenca')!.json()).toEqual({ resposta: 'naoVou' })
  })

  it.each([
    ['Fora', { resposta: 'naoVou', posicaoNaEspera: null }],
    ['Espera (2º)', { resposta: 'vou', posicaoNaEspera: 2 }],
  ])('a barra mostra o meu estado: %s', async (rotulo, presenca) => {
    abrirJogo({ ...jogo, minhaPresenca: presenca })
    expect(await minhaPresenca(rotulo)).toBeDefined()
  })

  it('com o jogo já começado (409), mostra a mensagem da API', async () => {
    abrirJogo(jogo, { [`PUT ${rotaDoJogo}/presenca`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já começou.' } } })

    await responder('Responder', /^Fora/)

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

    fireEvent.click(chave('Bruno'))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/jogadores/u2/presenca')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/jogadores/u2/presenca')!.json()).toEqual({ resposta: 'naoVou' })

    await waitFor(() => expect(chave('Fábio').hasAttribute('disabled')).toBe(false))
    fireEvent.click(chave('Fábio'))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/jogadores/u6/presenca')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/jogadores/u6/presenca')!.json()).toEqual({ resposta: 'vou' })
  })

  it('admin: Remover fica no menu ⋮ e pede confirmação; o organizador não tem menu', async () => {
    const pedidos = abrirJogo(comoAdmin, { [`DELETE ${rotaDoJogo}/jogadores/u2`]: { status: 204 } }, 'jogadores')

    clicar(await nomeDoBotao('Mais ações para Bruno'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Remover do jogo' }))
    expect(screen.queryByRole('button', { name: 'Mais ações para Ana' })).toBeNull()
    expect(screen.getByText('Remover Bruno do jogo?')).toBeDefined()
    expect(pedidoPara(pedidos, 'DELETE', '/jogadores/u2')).toBeUndefined()
    clicar('Sim, remover')

    await waitFor(() => expect(pedidoPara(pedidos, 'DELETE', '/jogadores/u2')).toBeDefined())
    expect(await screen.findByText('Jogador removido')).toBeDefined()
  })

  it('jogo do mensal: os admins são do mensal (os dois menus levam aos mensalistas)', async () => {
    abrirJogo(comoAdmin, {}, 'jogadores')

    clicar(await nomeDoBotao('Mais ações para Bruno'))
    expect(screen.getByRole('menuitem', { name: 'Admins do mensal' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}/mensalistas`)
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    clicar('Mais ações para Pelada de Domingo')
    expect(screen.getByRole('menuitem', { name: 'Admins do mensal' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}/mensalistas`)
    expect(screen.queryByRole('menuitem', { name: 'Selecionar admins' })).toBeNull()
  })

  it('avulso solto: Tornar admin pelo menu e Selecionar admins com o organizador travado', async () => {
    const pedidos = abrirJogo(avulsoSolto, { [`PUT ${rotaDoJogo}/administradores`]: { status: 200, corpo: avulsoSolto } }, 'jogadores')

    clicar(await nomeDoBotao('Mais ações para Bruno'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Tornar admin' }))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/administradores')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/administradores')!.json()).toEqual({ usuarioIds: ['u2'] })

    clicar(await nomeDoBotao('Mais ações para Pelada de Domingo'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Selecionar admins' }))
    const ana = screen.getByRole('checkbox', { name: /Ana/ }) as HTMLInputElement
    expect(ana.checked && ana.disabled).toBe(true)
    fireEvent.click(screen.getByRole('checkbox', { name: /Edu/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Fábio/ }))
    clicar('Salvar admins')
    await waitFor(() => expect(pedidos.filter((pedido) => pedido.url.endsWith('/administradores'))).toHaveLength(2))
    expect(await pedidos.filter((pedido) => pedido.url.endsWith('/administradores'))[1].json()).toEqual({ usuarioIds: ['u5', 'u6'] })
  })

  const encontrados = [
    { usuarioId: 'u9', nome: 'Carlão', nomeCompleto: 'Carlos Souza', posicao: 'VOL' },
    { usuarioId: 'u8', nome: 'Carol', nomeCompleto: 'Carolina Reis', posicao: 'MEI' },
    { usuarioId: 'u3', nome: 'Caio', nomeCompleto: 'Caio Lima', posicao: 'ATA' },
  ]
  const abrirConvidar = async (resposta: object) => {
    const pedidos = abrirJogo(comoAdmin, { 'GET /jogadores': { status: 200, corpo: encontrados }, ...resposta }, 'jogadores')
    fireEvent.click(await screen.findByRole('link', { name: 'Convidar jogadores' }))
    return pedidos
  }

  it('Convidar: busca a partir de 3 letras, escolhe vários e convida todos de uma vez', async () => {
    const pedidos = await abrirConvidar({ [`POST ${rotaDoJogo}/convidados`]: { status: 200, corpo: comoAdmin } })

    expect(await screen.findByRole('heading', { name: 'Convidar jogadores', level: 1 })).toBeDefined()
    expect(screen.queryByRole('region', { name: 'Link de convite' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Convidar jogadores' }).hasAttribute('disabled')).toBe(true)
    preencher('Buscar por apelido ou nome', 'Ca')
    await new Promise((pronto) => setTimeout(pronto, 400))
    expect(pedidos.some((pedido) => pedido.url.includes('/jogadores?'))).toBe(false)

    preencher('Buscar por apelido ou nome', 'Car')
    fireEvent.click(await screen.findByRole('checkbox', { name: /Carlão/ }))
    expect(new URL(pedidos.find((pedido) => pedido.url.includes('/jogadores?'))!.url).searchParams.get('busca')).toBe('Car')
    expect(screen.getByRole('checkbox', { name: /Caio.*Já está/ }).hasAttribute('disabled')).toBe(true)
    clicar('Tirar Carlão')
    fireEvent.click(screen.getByRole('checkbox', { name: /Carol/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Carlão/ }))
    clicar('Convidar 2 jogadores')

    expect(await screen.findByText('Convites enviados')).toBeDefined()
    expect(await pedidoPara(pedidos, 'POST', '/convidados')!.json()).toEqual({ usuarioIds: ['u8', 'u9'] })
    expect((await screen.findByRole('tab', { name: /Jogadores/ })).getAttribute('aria-selected')).toBe('true')
  })

  it('Convidar: o erro da API aparece e os escolhidos ficam', async () => {
    await abrirConvidar({ [`POST ${rotaDoJogo}/convidados`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já terminou.' } } })
    await screen.findByLabelText('Buscar por apelido ou nome')
    preencher('Buscar por apelido ou nome', 'Car')
    fireEvent.click(await screen.findByRole('checkbox', { name: /Carlão/ }))
    clicar('Convidar 1 jogador')

    expect((await screen.findByRole('alert')).textContent).toContain('O jogo já terminou.')
    expect(screen.getByRole('button', { name: 'Tirar Carlão' })).toBeDefined()
  })

  it('avulso solto: Convidar tem WhatsApp, copia o link e gera um código novo', async () => {
    const copiar = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText: copiar } })
    const pedidos = abrirJogo(avulsoSolto, { [`POST ${rotaDoJogo}/convite`]: { status: 200, corpo: { codigo: 'NOV-0001' } } }, 'jogadores')

    fireEvent.click(await screen.findByRole('link', { name: 'Convidar jogadores' }))
    expect(await screen.findByText('PDA-7K3Q')).toBeDefined()
    const link = `${window.location.origin}/convite/PDA-7K3Q`
    expect(new URL(screen.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')!).searchParams.get('text')).toContain(link)
    clicar('Link')
    await waitFor(() => expect(copiar).toHaveBeenCalledWith(link))
    expect(await screen.findByRole('button', { name: 'Copiado!' })).toBeDefined()

    clicar('Gerar novo')
    expect(await screen.findByText('Código novo gerado')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/convite'))).toBe(true)
  })

  it('Convidar com o jogo rolando: cada escolhido entra confirmado', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    const pedidos = await abrirConvidar({ [`POST ${rotaDoJogo}/jogadores`]: { status: 200, corpo: comoAdmin } })
    await screen.findByLabelText('Buscar por apelido ou nome')
    preencher('Buscar por apelido ou nome', 'Car')
    fireEvent.click(await screen.findByRole('checkbox', { name: /Carlão/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Carol/ }))
    clicar('Convidar 2 jogadores')

    expect(await screen.findByText('2 jogadores entraram.')).toBeDefined()
    const enviados = pedidos.filter((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/jogadores'))
    expect(await Promise.all(enviados.map((pedido) => pedido.json()))).toEqual([{ usuarioId: 'u9' }, { usuarioId: 'u8' }])
  })

  it('quem não tem conta não vira admin', async () => {
    const [ana, bruno, ...resto] = avulsoSolto.jogadores
    abrirJogo({ ...avulsoSolto, jogadores: [ana, { ...bruno, semConta: true }, ...resto] }, {}, 'jogadores')

    clicar(await nomeDoBotao('Mais ações para Pelada de Domingo'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Selecionar admins' }))
    expect(screen.getByRole('checkbox', { name: /Ana/ })).toBeDefined()
    expect(screen.queryByRole('checkbox', { name: /Bruno/ })).toBeNull()
  })

  it('admin edita e cancela pelo menu ⋮; a folha confirma e mostra o erro', async () => {
    const pedidos = abrirJogo(comoAdmin, { [`POST ${rotaDoJogo}/cancelar`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já foi cancelado.' } } })

    clicar(await nomeDoBotao('Mais ações para Pelada de Domingo'))
    expect(screen.getByRole('menuitem', { name: 'Editar jogo' }).getAttribute('href')).toBe(`${rotaDoJogo}/editar`)
    fireEvent.click(screen.getByRole('menuitem', { name: 'Cancelar jogo' }))
    expect(pedidos.some((pedido) => pedido.url.endsWith('/cancelar'))).toBe(false)
    clicar('Cancelar o jogo')

    expect((await screen.findByRole('alert')).textContent).toContain('O jogo já foi cancelado.')
  })

  it('cancelar dá certo: as ações saem da tela e o aviso aparece mesmo assim', async () => {
    const cancelado = { ...comoAdmin, situacao: 'cancelado' }
    abrirJogo(comoAdmin, { [`POST ${rotaDoJogo}/cancelar`]: { status: 200, corpo: cancelado } })
    clicar(await nomeDoBotao('Mais ações para Pelada de Domingo'))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Cancelar jogo' }))

    // Depois de cancelar, a API devolve o jogo cancelado.
    const anterior = globalThis.fetch
    globalThis.fetch = (async (pedido: Request) =>
      pedido.method === 'GET' && new URL(pedido.url).pathname === rotaDoJogo ? Response.json(cancelado) : anterior(pedido)) as typeof fetch
    clicar('Cancelar o jogo')

    expect(await screen.findByText('Os jogadores já veem o jogo como cancelado.')).toBeDefined()
    expect(screen.queryByRole('button', { name: /Mais ações/ })).toBeNull()
  })

  it('no dia do jogo conta as horas até o início e ainda deixa responder', async () => {
    congelarRelogio('2026-12-20T06:50:00-03:00')
    abrirJogo(jogo)

    expect(await screen.findByText('2h10 para marcar estatísticas...')).toBeDefined()
    expect(await minhaPresenca('Responder')).toBeDefined()
  })

  it('em andamento: AO VIVO sem a minha presença; o admin ainda ajusta a lista', async () => {
    congelarRelogio('2026-12-20T10:35:30-03:00')
    abrirJogo(avulsoSolto)

    const relogio = await screen.findByRole('timer', { name: 'Tempo de jogo' })
    expect(relogio.textContent).toContain('AO VIVO')
    expect(relogio.textContent).toContain('95:30')
    expect(relogio.textContent).toContain('faltam 25 min · fim às 11:00')
    expect(screen.getByRole('progressbar', { name: 'Andamento do jogo' })).toBeDefined()
    expect(screen.queryByRole('button', { name: /Sua presença|Mais ações/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Marcar estatísticas' })).toBeDefined()

    fireEvent.click(screen.getByRole('tab', { name: /Jogadores/ }))
    expect(chave('Bruno')).toBeDefined()
    fireEvent.click(screen.getByRole('link', { name: 'Convidar jogadores' }))
    expect(await screen.findByLabelText('Buscar por apelido ou nome')).toBeDefined()
    expect(screen.queryByText('PDA-7K3Q')).toBeNull()
  })

  it('depois do fim mostra Encerrado e a lista congela', async () => {
    congelarRelogio('2026-12-20T11:00:00-03:00')
    abrirJogo(comoAdmin)

    expect(await screen.findByText('Jogo encerrado')).toBeDefined()
    expect(screen.queryByRole('button', { name: /Sua presença/ })).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /Jogadores/ }))
    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Convidar jogadores' })).toBeNull()
  })

  it('Estatísticas antes do jogo: explica e conta o tempo na barra, sem chamar a API', async () => {
    const pedidos = abrirJogo(jogo, {}, 'estatisticas')
    expect(await screen.findByText('Aguarde o início do jogo...')).toBeDefined()
    expect(screen.getByText('21h00 para o início do jogo...')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.url.endsWith('/estatisticas'))).toBe(false)
  })

  it('Estatísticas durante o jogo: a súmula só para ler', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    const sumula = [{ usuarioId: 'u2', nome: 'Bruno', nomeCompleto: 'Bruno Silva', fotoAtualizadaEm: null, posicao: 'GOL', gols: 0, assistencias: 1, defesas: 7, desarmes: 2, avaliou: false }]
    abrirJogo(jogo, { [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: sumula } }, 'estatisticas')

    const linha = (await screen.findByText('Bruno')).closest('tr')!
    expect([...linha.querySelectorAll('td')].map((celula) => celula.textContent)).toEqual(['0', '1', '7', '2'])
    expect(screen.getByRole('columnheader', { name: 'Def.' })).toBeDefined()
    expect(screen.getByText('Jogo em andamento...')).toBeDefined()
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it('jogo cancelado mostra o aviso e nenhuma ação', async () => {
    abrirJogo({ ...comoAdmin, situacao: 'cancelado' })

    expect(await screen.findByText('Jogo cancelado')).toBeDefined()
    const info = screen.getByRole('tabpanel')
    expect(within(info).queryByRole('button', { name: /Sua presença|Compartilhar/ })).toBeNull()
    expect(screen.queryByRole('button', { name: /Mais ações/ })).toBeNull()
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
    const semExtras = { ...jogoCompleto, dados: { ...dadosDoJogo, precoAvulso: null, intensidade: null } }
    expect(fichaDoJogo(semExtras as never).map(([rotulo]) => rotulo)).toEqual(['Tipo da quadra', 'Configuração', 'Duração'])
    const completo = fichaDoJogo({ ...jogoCompleto, precoMensal: 80 } as never)
    expect(completo.map(([rotulo]) => rotulo)).toEqual(expect.arrayContaining(['Preço mensalista', 'Intensidade']))
  })
})
