import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { camposVazios, mascaraDeReais, validarJogo, vagasSugeridas } from './campos.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const id = jogoDoMensal.mensalId
const idDoHorario = 'dddddddd-0000-0000-0000-000000000001'
const { data: _data, horarioInicio: _horario, ...dadosDoMensal } = dadosDoJogo
const mensal = {
  id,
  ...dadosDoMensal,
  precoMensal: 80,
  horarios: [{ id: idDoHorario, diaDaSemana: 'domingo', horarioInicio: '09:00' }],
  fuso: 'America/Sao_Paulo',
  organizador: 'Ana',
  meuPapel: 'organizador',
  souAdministrador: true,
  mensalistas: 12,
  codigoConvite: 'PDA-7K3Q',
  proximoJogo: jogoDoMensal,
  ultimosJogos: [{ ...jogoDoMensal, id: 'aaaaaaaa-0000-0000-0000-000000000009', inicio: '2026-12-13T09:00:00-03:00', fim: '2026-12-13T11:00:00-03:00' }],
}

describe('criar mensal', () => {
  it('passo 1: Avançar cria o mensal e segue para os detalhes', async () => {
    logar()
    const pedidos = simularApi({ ...perfil, 'POST /mensais': { status: 201, corpo: mensal }, [`GET /mensais/${id}`]: { status: 200, corpo: mensal } })
    abrir('/mensais/novo')

    expect(await screen.findByRole('heading', { name: 'Informações gerais' })).toBeDefined()
    preencher('Nome do jogo', 'Pelada de Domingo')
    preencher(/^Local/, 'Final 614')
    fireEvent.click(screen.getByRole('radio', { name: 'Domingo' }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Detalhes' })).toBeDefined()
    const criacao = pedidos.find((pedido) => pedido.method === 'POST')!
    expect(await criacao.json()).toEqual({
      nome: 'Pelada de Domingo',
      local: 'Final 614',
      duracaoMinutos: 60,
      jogadoresPorLado: 6,
      piso: 'society',
      vagas: 14,
      precoAvulso: null,
      precoMensal: null,
      intensidade: null,
      horarios: [{ id: null, diaDaSemana: 'domingo', horarioInicio: '20:00' }],
    })
  })

  it('passo 1: sem "Começa em" e com as vagas por jogo explicadas na dica', async () => {
    logar()
    simularApi(perfil)
    abrir('/mensais/novo')

    const vagas = await screen.findByLabelText('Vagas por jogo')
    const dica = screen.getByText('Padrão dos jogos. Cada jogo pode mudar em Editar jogo.')
    expect(vagas.getAttribute('aria-describedby')).toBe(dica.id)
    expect(screen.queryByLabelText('Nº de vagas')).toBeNull()
    expect(screen.queryByText('Começa em')).toBeNull()
  })

  it('3 jogos no sábado viram 3 horários no sábado, um depois do outro', async () => {
    logar()
    const pedidos = simularApi({ ...perfil, 'POST /mensais': { status: 201, corpo: mensal }, [`GET /mensais/${id}`]: { status: 200, corpo: mensal } })
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pelada de Sábado')
    preencher(/^Local/, 'Final 614')
    fireEvent.click(screen.getByLabelText('Jogos por semana'))
    fireEvent.click(screen.getByRole('option', { name: '3' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sábado' }))

    const linhas = screen.getAllByRole('listitem', { name: /^Jogo \d$/ })
    expect(linhas.map((linha) => linha.textContent)).toEqual([expect.stringContaining('Sábado'), expect.stringContaining('Sábado'), expect.stringContaining('Sábado')])
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Detalhes' })).toBeDefined()
    const corpo = await pedidos.find((pedido) => pedido.method === 'POST')!.json()
    expect(corpo.horarios).toEqual([
      { id: null, diaDaSemana: 'sabado', horarioInicio: '20:00' },
      { id: null, diaDaSemana: 'sabado', horarioInicio: '21:00' },
      { id: null, diaDaSemana: 'sabado', horarioInicio: '22:00' },
    ])
  })

  it('jogos que se cruzam: o erro aparece na linha e nada vai para a API', async () => {
    logar()
    const pedidos = simularApi(perfil)
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pelada de Sábado')
    preencher(/^Local/, 'Final 614')
    fireEvent.click(screen.getByLabelText('Jogos por semana'))
    fireEvent.click(screen.getByRole('option', { name: '2' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Sábado' }))
    fireEvent.click(screen.getByLabelText('Duração'))
    fireEvent.click(screen.getByRole('option', { name: '1h30' }))
    clicar('Avançar')

    const segunda = screen.getByRole('listitem', { name: 'Jogo 2' })
    expect(within(segunda).getByText('Dois jogos no mesmo dia não podem se cruzar.')).toBeDefined()
    expect(pedidos.filter((pedido) => pedido.method === 'POST')).toHaveLength(0)
  })

  it('o erro da API num horário vai para a linha dele', async () => {
    logar()
    simularApi({ ...perfil, 'POST /mensais': { status: 400, corpo: { status: 400, errors: { 'Horarios[0].HorarioInicio': ['Dois jogos no mesmo dia não podem se cruzar.'] } } } })
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pelada de Domingo')
    preencher(/^Local/, 'Final 614')
    fireEvent.click(screen.getByRole('radio', { name: 'Domingo' }))
    clicar('Avançar')

    const primeira = await screen.findByRole('listitem', { name: 'Jogo 1' })
    expect(await within(primeira).findByText('Dois jogos no mesmo dia não podem se cruzar.')).toBeDefined()
  })

  it('não envia com campos inválidos e mostra o erro no campo', async () => {
    logar()
    const pedidos = simularApi(perfil)
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pe')
    clicar('Avançar')

    expect(screen.getByText('O nome precisa ter de 3 a 60 caracteres.')).toBeDefined()
    expect(screen.getByText('Escolha o dia da semana.')).toBeDefined()
    expect(pedidos.filter((pedido) => pedido.method === 'POST')).toHaveLength(0)
  })

  it('mostra no campo o erro de validação que a API devolve', async () => {
    logar()
    simularApi({ ...perfil, 'POST /mensais': { status: 400, corpo: { status: 400, errors: { 'Local': ['O local precisa ter de 2 a 80 caracteres.'] } } } })
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pelada de Domingo')
    preencher(/^Local/, 'Final 614')
    fireEvent.click(screen.getByRole('radio', { name: 'Domingo' }))
    clicar('Avançar')

    expect((await screen.findByText('O local precisa ter de 2 a 80 caracteres.')).id).toBe('local-erro')
  })

  it('passo 2: salva preços e intensidade e vai ao convite com o link', async () => {
    logar()
    const pedidos = simularApi({
      ...perfil,
      [`GET /mensais/${id}`]: { status: 200, corpo: mensal },
      [`PUT /mensais/${id}`]: { status: 200, corpo: mensal },
      [`GET /mensais/${id}/membros`]: { status: 200, corpo: [{ id: perfilCompleto.id, nome: 'Ana', nomeCompleto: 'Ana Souza', posicao: 'MEI', papel: 'organizador' }] },
    })
    abrir(`/mensais/${id}/detalhes`)

    await screen.findByRole('heading', { name: 'Detalhes' })
    preencher(/^Preço avulso/, '2550')
    expect((screen.getByLabelText(/^Preço avulso/) as HTMLInputElement).value).toBe('25,50')
    fireEvent.click(screen.getByRole('radio', { name: 'Disputado' }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Convide seus mensalistas' })).toBeDefined()
    const corpo = await pedidos.find((pedido) => pedido.method === 'PUT')!.json()
    expect(corpo).toMatchObject({ precoAvulso: 25.5, intensidade: 'disputado', precoMensal: 80 })
    expect(corpo).not.toHaveProperty('dataInicio')
    expect(corpo.horarios).toEqual([{ id: idDoHorario, diaDaSemana: 'domingo', horarioInicio: '09:00' }])
    expect(screen.getByText('PDA-7K3Q')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Compartilhar link de convite' })).toBeDefined()
    expect(await screen.findByText(/Organizador/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'Concluir' }).getAttribute('href')).toBe(`/mensais/${id}`)
  })
})

describe('página do mensal', () => {
  beforeEach(() => congelarRelogio())

  it('mostra o mensal, o próximo jogo e marca presença', async () => {
    logar()
    const pedidos = simularApi({
      ...perfil,
      [`GET /mensais/${id}`]: { status: 200, corpo: mensal },
      [`PUT /jogos/${jogoDoMensal.id}/presenca`]: { status: 200, corpo: {} },
    })
    abrir(`/mensais/${id}`)

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
    expect(screen.getByText('Organizador: Ana')).toBeDefined()
    expect(screen.getByText(/Domingo 09:00/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'Editar' }).getAttribute('href')).toBe(`/mensais/${id}/editar`)
    expect(screen.getByRole('heading', { name: 'Próximo jogo · 14 confirmados' })).toBeDefined()
    expect(screen.getByRole('link', { name: '12 mensalistas' }).getAttribute('href')).toBe(`/mensais/${id}/mensalistas`)
    expect(screen.getByRole('link', { name: 'Marcar jogo extra' }).getAttribute('href')).toBe(`/avulsos/novo?mensal=${id}`)

    clicar('Sua presença: Dentro')
    const folha = within(screen.getByRole('dialog', { name: 'Sua presença' }))
    expect(folha.getByText('Você está dentro.')).toBeDefined()
    fireEvent.click(folha.getByRole('button', { name: /Fora/ }))
    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(true))
    expect(await pedidos.find((pedido) => pedido.method === 'PUT')!.json()).toEqual({ resposta: 'naoVou' })
  })

  it('mostra os três primeiros do ranking do ano e leva a ele', async () => {
    logar()
    const linha = { usuarioId: 'u2', nome: 'Bruno', posicao: 'GOL', fotoAtualizadaEm: null, valor: 9.4, jogos: 3 }
    simularApi({
      ...perfil,
      [`GET /mensais/${id}`]: { status: 200, corpo: mensal },
      [`GET /mensais/${id}/ranking`]: { status: 200, corpo: { ano: 2026, partidas: 3, rankings: { nota: [linha], gols: [], assistencias: [], defesas: [], desarmes: [] } } },
    })
    abrir(`/mensais/${id}`)

    expect(await screen.findByText('9,4')).toBeDefined()
    expect(screen.getByRole('link', { name: /Ranking do ano.*Bruno, nota ?9,4/ }).getAttribute('href')).toBe(`/mensais/${id}/ranking`)
  })

  it('da pelada do mensal, o Voltar leva de volta ao mensal', async () => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo: mensal } })
    abrir(`/mensais/${id}`)

    fireEvent.click(await screen.findByRole('link', { name: /Domingo, 20\/12/ }))
    expect(await screen.findByRole('heading', { name: 'Jogo não encontrado' })).toBeDefined()
    clicar('Fechar')
    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
  })

  it('sem próximo jogo, mostra a última partida', async () => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo: { ...mensal, proximoJogo: null } } })
    abrir(`/mensais/${id}`)

    expect(await screen.findByRole('heading', { name: /^Última partida/ })).toBeDefined()
    expect(screen.queryByRole('button', { name: /Sua presença/ })).toBeNull()
  })

  const membros = [
    { id: perfilCompleto.id, nome: 'Ana', nomeCompleto: 'Ana Souza', posicao: 'MEI', papel: 'organizador' },
    { id: 'u2', nome: 'Bruno', nomeCompleto: 'Bruno Silva', posicao: 'GOL', papel: 'administrador' },
    { id: 'u3', nome: 'Caio', nomeCompleto: 'Caio Lima', posicao: 'ATA', papel: 'mensalista' },
  ]

  const abrirMensalistas = (corpo: object, extras = {}) => {
    logar()
    const pedidos = simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo }, [`GET /mensais/${id}/membros`]: { status: 200, corpo: membros }, ...extras })
    abrir(`/mensais/${id}/mensalistas`)
    return pedidos
  }

  const pedidoPara = (pedidos: Request[], metodo: string, fim: string) => pedidos.find((pedido) => pedido.method === metodo && pedido.url.endsWith(fim))

  it('admin: no menu ⋮ de cada um, Remover (com confirmação) e Tornar admin; o organizador não sai', async () => {
    const pedidos = abrirMensalistas(mensal, {
      [`DELETE /mensais/${id}/membros/u3`]: { status: 204 },
      [`PUT /mensais/${id}/administradores`]: { status: 200, corpo: membros },
    })

    expect(await screen.findByText('Caio')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Mais ações para Ana' })).toBeNull()
    expect(screen.getByText(/^Admin ·/)).toBeDefined()

    clicar('Mais ações para Caio')
    fireEvent.click(screen.getByRole('menuitem', { name: 'Remover do mensal' }))
    expect(pedidoPara(pedidos, 'DELETE', '/membros/u3')).toBeUndefined()
    clicar('Sim, remover')
    await waitFor(() => expect(pedidoPara(pedidos, 'DELETE', '/membros/u3')).toBeDefined())

    clicar('Mais ações para Caio')
    fireEvent.click(screen.getByRole('menuitem', { name: 'Tornar admin' }))
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/administradores')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/administradores')!.json()).toEqual({ usuarioIds: ['u2', 'u3'] })
  })

  it('admin: Selecionar admins com o organizador travado e Convidar pela busca', async () => {
    const pedidos = abrirMensalistas(mensal, {
      [`PUT /mensais/${id}/administradores`]: { status: 200, corpo: membros },
      'GET /jogadores': { status: 200, corpo: [{ usuarioId: 'u9', nome: 'Davi', nomeCompleto: 'Davi Lima', posicao: 'ZAG' }] },
      [`POST /mensais/${id}/membros`]: { status: 200, corpo: membros },
    })

    fireEvent.click(await screen.findByRole('button', { name: 'Selecionar admins' }))
    const ana = (await screen.findByRole('checkbox', { name: /Ana/ })) as HTMLInputElement
    expect(ana.checked && ana.disabled).toBe(true)
    expect((screen.getByRole('checkbox', { name: /Bruno/ }) as HTMLInputElement).checked).toBe(true)
    fireEvent.click(screen.getByRole('checkbox', { name: /Bruno/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Caio/ }))
    clicar('Salvar admins')
    await waitFor(() => expect(pedidoPara(pedidos, 'PUT', '/administradores')).toBeDefined())
    expect(await pedidoPara(pedidos, 'PUT', '/administradores')!.json()).toEqual({ usuarioIds: ['u3'] })

    fireEvent.click(screen.getByRole('link', { name: 'Convidar mensalistas' }))
    await screen.findByLabelText('Buscar por apelido ou nome')
    preencher('Buscar por apelido ou nome', 'Dav')
    fireEvent.click(await screen.findByRole('checkbox', { name: /Davi/ }))
    clicar('Convidar 1 jogador')
    await waitFor(() => expect(pedidoPara(pedidos, 'POST', '/membros')).toBeDefined())
    expect(await pedidoPara(pedidos, 'POST', '/membros')!.json()).toEqual({ usuarioId: 'u9' })
    expect(await screen.findByRole('heading', { name: 'Mensalistas', level: 1 })).toBeDefined()
  })

  it('quem não é admin vê a lista, sem Convidar nem o menu ⋮', async () => {
    abrirMensalistas({ ...mensal, meuPapel: 'mensalista', souAdministrador: false, codigoConvite: null })

    expect(await screen.findByText('Caio')).toBeDefined()
    expect(screen.queryByRole('link', { name: /Convidar/ })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Selecionar admins' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Mais ações|Remover/ })).toBeNull()
  })

  it('Convidar: um erro no meio tira dos escolhidos só quem já entrou', async () => {
    const achado = (usuarioId: string, nome: string) => ({ usuarioId, nome, nomeCompleto: `${nome} Lima`, posicao: 'ZAG' })
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo: mensal }, [`GET /mensais/${id}/membros`]: { status: 200, corpo: membros }, 'GET /jogadores': { status: 200, corpo: [achado('u8', 'Dani'), achado('u9', 'Danilo')] } })
    const anterior = globalThis.fetch
    globalThis.fetch = (async (pedido: Request) => {
      if (pedido.method !== 'POST') return anterior(pedido)
      const { usuarioId } = await pedido.clone().json()
      return usuarioId === 'u8' ? Response.json(membros) : Response.json({ detail: 'Este jogador já é do mensal.' }, { status: 409 })
    }) as typeof fetch
    abrir(`/mensais/${id}/convidar`)

    await screen.findByLabelText('Buscar por apelido ou nome')
    preencher('Buscar por apelido ou nome', 'Dan')
    fireEvent.click(await screen.findByRole('checkbox', { name: /Dani Lima/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Danilo Lima/ }))
    clicar('Convidar 2 jogadores')

    expect((await screen.findByRole('alert')).textContent).toContain('Este jogador já é do mensal.')
    expect(within(screen.getByRole('list', { name: 'Escolhidos' })).getAllByRole('button').map((ficha) => ficha.getAttribute('aria-label'))).toEqual(['Tirar Danilo'])
  })

  it('quem não é do mensal vê que ele não foi encontrado', async () => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 404 } })
    abrir(`/mensais/${id}`)

    expect(await screen.findByRole('heading', { name: 'Mensal não encontrado' })).toBeDefined()
  })
})

describe('regras do formulário do jogo', () => {
  it('sugere as vagas', () => {
    expect(vagasSugeridas(6)).toBe(14)
    expect(vagasSugeridas(11)).toBe(24)
  })

  it('recusa data passada, vagas fora da faixa e preço inválido', () => {
    const agora = new Date(2026, 11, 19)
    const resultado = validarJogo({ ...camposVazios(), nome: 'Pelada', local: 'Final 614', data: '2026-12-18', vagas: '61', precoAvulso: 'abc' }, agora)
    expect(resultado.ok).toBe(false)
    if (!resultado.ok) expect(Object.keys(resultado.erros).sort()).toEqual(['data', 'precoAvulso', 'vagas'])
  })

  it('máscara de reais: só dígitos, centavos nos 2 últimos, até 9.999,99', () => {
    expect(mascaraDeReais('2550')).toBe('25,50')
    expect(mascaraDeReais('R$ 7')).toBe('0,07')
    expect(mascaraDeReais('999999')).toBe('9.999,99')
    expect(mascaraDeReais('12345678')).toBe('1.234,56')
    expect(mascaraDeReais('')).toBe('')
    const resultado = validarJogo({ ...camposVazios(), nome: 'Pelada', local: 'Final 614', data: '2026-12-20', precoAvulso: '9.999,99' }, new Date(2026, 11, 19))
    expect(resultado.ok && resultado.dados.precoAvulso).toBe(9999.99)
  })
})
