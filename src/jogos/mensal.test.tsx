import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { camposDe, camposVazios, hoje, mascaraDeReais, proximaData, validarJogo, vagasSugeridas } from './campos.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const id = jogoDoMensal.mensalId
const daquiAUmaSemana = new Date(Date.now() + 7 * 86_400_000)
const doisDigitos = (n: number) => String(n).padStart(2, '0')
const dataFutura = {
  texto: `${doisDigitos(daquiAUmaSemana.getDate())}/${doisDigitos(daquiAUmaSemana.getMonth() + 1)}/${daquiAUmaSemana.getFullYear()}`,
  iso: `${daquiAUmaSemana.getFullYear()}-${doisDigitos(daquiAUmaSemana.getMonth() + 1)}-${doisDigitos(daquiAUmaSemana.getDate())}`,
}

const idDoHorario = 'dddddddd-0000-0000-0000-000000000001'
const { data: _data, horarioInicio: _horario, ...dadosDoMensal } = dadosDoJogo
const mensal = {
  id,
  ...dadosDoMensal,
  dataInicio: dataFutura.iso,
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
    expect((screen.getByLabelText(/^Começa em/) as HTMLInputElement).value).toBe(hoje().split('-').reverse().join('/'))
    preencher(/^Começa em/, dataFutura.texto)
    fireEvent.click(screen.getByRole('radio', { name: 'Domingo' }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Detalhes' })).toBeDefined()
    const criacao = pedidos.find((pedido) => pedido.method === 'POST')!
    expect(await criacao.json()).toEqual({
      nome: 'Pelada de Domingo',
      local: 'Final 614',
      dataInicio: dataFutura.iso,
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
      [`GET /mensais/${id}/membros`]: { status: 200, corpo: [{ id: perfilCompleto.id, nome: 'Ana', posicao: 'MEI', papel: 'organizador' }] },
    })
    abrir(`/mensais/${id}/detalhes`)

    await screen.findByRole('heading', { name: 'Detalhes' })
    preencher(/^Preço avulso/, '2550')
    expect((screen.getByLabelText(/^Preço avulso/) as HTMLInputElement).value).toBe('25,50')
    fireEvent.click(screen.getByRole('radio', { name: 'Disputado' }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Convide seus mensalistas' })).toBeDefined()
    const corpo = await pedidos.find((pedido) => pedido.method === 'PUT')!.json()
    expect(corpo).toMatchObject({ precoAvulso: 25.5, intensidade: 'disputado', precoMensal: 80, dataInicio: dataFutura.iso })
    expect(corpo.horarios).toEqual([{ id: idDoHorario, diaDaSemana: 'domingo', horarioInicio: '09:00' }])
    expect(screen.getByText('PDA-7K3Q')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Compartilhar link de convite' })).toBeDefined()
    expect(await screen.findByText('Organizador')).toBeDefined()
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
    expect(screen.getByText('Organizador:').textContent).toBe('Organizador: Ana')
    expect(screen.getByText('Mensal · domingos')).toBeDefined()
    expect(screen.getByText(/Domingo 09:00 · 2 h/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'Editar' }).getAttribute('href')).toBe(`/mensais/${id}/editar`)
    expect(screen.getByRole('heading', { name: 'Próximo jogo · 14 confirmados' })).toBeDefined()
    expect(screen.getByRole('link', { name: '+ Marcar jogo extra' }).getAttribute('href')).toBe(`/avulsos/novo?mensal=${id}`)
    expect(screen.getByText('Ranking após o 1º jogo finalizado.')).toBeDefined()

    const presenca = within(screen.getByRole('group', { name: 'Sua presença' }))
    expect(presenca.getByText('Você está dentro')).toBeDefined()
    expect(presenca.queryByRole('button')).toBeNull()
    // A presença aparece uma vez só (sem o selo antigo "Confirmado · 14/14 jogadores"); as vagas, como número neutro.
    const proximo = within(screen.getByText('14 de 14 vagas').closest('article')!)
    expect(proximo.queryByText(/Confirmado ·/)).toBeNull()
    fireEvent.click(presenca.getByRole('switch', { name: 'Vou jogar' }))
    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(true))
    expect(await pedidos.find((pedido) => pedido.method === 'PUT')!.json()).toEqual({ resposta: 'naoVou' })
  })

  it('da pelada do mensal, o Voltar leva de volta ao mensal', async () => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo: mensal } })
    abrir(`/mensais/${id}`)

    fireEvent.click(await screen.findByRole('link', { name: 'Ver detalhes →' }))
    expect(await screen.findByRole('heading', { name: 'Jogo não encontrado' })).toBeDefined()
    clicar('Voltar para a tela anterior')
    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
  })

  it.each([
    [{ resposta: 'naoVou', posicaoNaEspera: null }, 'Você não vai', 'false', []],
    [{ resposta: 'vou', posicaoNaEspera: 3 }, 'Você está na espera (3º)', 'true', []],
    [{ resposta: 'pendente', posicaoNaEspera: null }, 'Você ainda não respondeu', 'false', ['Avisar que não vou']],
  ])('próximo jogo: presença %o mostra o estado e a posição da chave', async (minhaPresenca, texto, ligada, botoes) => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo: { ...mensal, proximoJogo: { ...jogoDoMensal, minhaPresenca } } } })
    abrir(`/mensais/${id}`)

    const presenca = within(await screen.findByRole('group', { name: 'Sua presença' }))
    expect(presenca.getByText(texto)).toBeDefined()
    expect(within(screen.getByText('14 de 14 vagas').closest('article')!).queryByText(/^(Confirmado ·|Na espera \(|Responda ·)/)).toBeNull()
    expect(presenca.getByRole('switch', { name: 'Vou jogar' }).getAttribute('aria-checked')).toBe(ligada)
    expect(presenca.queryAllByRole('button').map((botao) => botao.textContent)).toEqual(botoes)
  })

  const membros = [
    { id: perfilCompleto.id, nome: 'Ana', posicao: 'MEI', papel: 'organizador' },
    { id: 'u2', nome: 'Bruno', posicao: 'GOL', papel: 'administrador' },
    { id: 'u3', nome: 'Caio', posicao: 'ATA', papel: 'mensalista' },
  ]

  const abrirMensal = (corpo: object, extras = {}) => {
    logar()
    const pedidos = simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 200, corpo }, [`GET /mensais/${id}/membros`]: { status: 200, corpo: membros }, ...extras })
    abrir(`/mensais/${id}`)
    return pedidos
  }

  const pedidoPara = (pedidos: Request[], metodo: string, fim: string) => pedidos.find((pedido) => pedido.method === metodo && pedido.url.endsWith(fim))

  it('admin: menu ⋮ do mensalista remove (com confirmação) e torna admin; o organizador não tem menu', async () => {
    const pedidos = abrirMensal(mensal, {
      [`DELETE /mensais/${id}/membros/u3`]: { status: 204 },
      [`PUT /mensais/${id}/administradores`]: { status: 200, corpo: membros },
    })

    fireEvent.click(await screen.findByRole('button', { name: 'Ver lista' }))
    expect(await screen.findByText('Caio')).toBeDefined()
    // A lista aberta não repete o título "Mensalistas" do cartão.
    expect(screen.getAllByRole('heading', { name: /^Mensalistas/ })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Mais ações para Ana' })).toBeNull()
    expect(screen.getByText('Admin')).toBeDefined()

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
    const pedidos = abrirMensal(mensal, {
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

    clicar('Convidar')
    preencher('Buscar por apelido ou nome', 'Dav')
    fireEvent.click(await screen.findByRole('button', { name: 'Adicionar Davi' }))
    await waitFor(() => expect(pedidoPara(pedidos, 'POST', '/membros')).toBeDefined())
    expect(await pedidoPara(pedidos, 'POST', '/membros')!.json()).toEqual({ usuarioId: 'u9' })
  })

  it('quem não é admin não vê Editar, Convidar nem o menu ⋮', async () => {
    abrirMensal({ ...mensal, meuPapel: 'mensalista', souAdministrador: false, codigoConvite: null })

    fireEvent.click(await screen.findByRole('button', { name: 'Ver lista' }))
    expect(await screen.findByText('Caio')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Editar' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Convidar' })).toBeNull()
    expect(screen.queryByRole('button', { name: /Mais ações/ })).toBeNull()
    expect(screen.queryByRole('link', { name: '+ Marcar jogo extra' })).toBeNull()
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

  it('mensal antigo vem com a próxima data do mesmo dia da semana', () => {
    expect(camposDe({ ...dadosDoJogo, data: '2020-01-05' } as never).data).toBe(proximaData('domingo'))
  })
})
