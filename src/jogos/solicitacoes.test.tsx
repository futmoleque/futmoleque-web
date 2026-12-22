import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { avulso, congelarRelogio, logar, mensalResumo, perfilCompleto } from '../testes/jogos.ts'

const CAMPO = 'Buscar pelada por nome ou código do convite'
const JA_RESPONDIDA = 'Outro administrador já respondeu essa solicitação.'

const base = {
  'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
  'GET /mensais': { status: 200, corpo: [] },
  'GET /jogos/proximos': { status: 200, corpo: [] },
  'GET /solicitacoes': { status: 200, corpo: [] as object[] },
}

const mensalAchado = {
  tipo: 'mensal',
  id: mensalResumo.id,
  nome: 'Pelada de Domingo',
  local: 'Final 614',
  organizador: 'Bruno',
  horarios: mensalResumo.horarios,
  inicio: null,
  participantes: 12,
  participo: false,
  jaPedi: false,
}
const avulsoAchado = { ...mensalAchado, tipo: 'avulso', id: avulso.id, nome: 'Racha de Sábado', local: 'Arena Norte', horarios: null, inicio: avulso.inicio }

const pedidoDeCaio = { id: 's1', tipo: 'mensal', peladaId: mensalResumo.id, nomeDaPelada: 'Pelada de Domingo', jogadorId: 'u3', jogador: 'Caio', posicao: 'ZAG' }
const pedidoDeDavi = { ...pedidoDeCaio, id: 's2', tipo: 'avulso', peladaId: avulso.id, nomeDaPelada: 'Racha de Sábado', jogadorId: 'u4', jogador: 'Davi' }

const pedidosPara = (pedidos: Request[], metodo: string, rota: string) => pedidos.filter((pedido) => pedido.method === metodo && new URL(pedido.url).pathname === rota)

describe('busca de peladas', () => {
  beforeEach(() => {
    congelarRelogio()
    logar()
  })

  it('na home, com menos de 3 letras só orienta; depois mostra tipo, nome, local, organizador e quando', async () => {
    const pedidos = simularApi({ ...base, 'GET /peladas': { status: 200, corpo: [mensalAchado, avulsoAchado] } })
    abrir('/')

    await screen.findByLabelText(CAMPO)
    preencher(CAMPO, 'Pe')
    expect(screen.getByText(/Digite 3 letras ou mais/)).toBeDefined()

    preencher(CAMPO, 'Pelada')
    const [mensal, solto] = within(await screen.findByRole('list', { name: 'Peladas encontradas' })).getAllByRole('listitem')
    for (const texto of ['Mensal', 'Pelada de Domingo', 'Final 614', 'Bruno', 'Domingo 09:00']) expect(within(mensal).getByText(texto)).toBeDefined()
    for (const texto of ['Avulso', 'Racha de Sábado', 'Arena Norte', 'Sábado, 26/12 · 19:30']) expect(within(solto).getByText(texto)).toBeDefined()

    const buscas = pedidosPara(pedidos, 'GET', '/peladas')
    expect(buscas.map((pedido) => new URL(pedido.url).searchParams.get('busca'))).toEqual(['Pelada'])
  })

  it('em Próximas peladas, Pedir para entrar vira "Solicitação enviada"', async () => {
    const respostas = { ...base, 'GET /peladas': { status: 200, corpo: [mensalAchado] }, 'POST /solicitacoes': { status: 204 } }
    const pedidos = simularApi(respostas)
    abrir('/jogos')

    await screen.findByLabelText(CAMPO)
    preencher(CAMPO, 'AB12CD34')
    const pedir = await screen.findByRole('button', { name: 'Pedir para entrar em Pelada de Domingo' })
    respostas['GET /peladas'] = { status: 200, corpo: [{ ...mensalAchado, jaPedi: true }] }
    fireEvent.click(pedir)

    const lista = screen.getByRole('list', { name: 'Peladas encontradas' })
    expect(await within(lista).findByText('Solicitação enviada')).toBeDefined()
    expect(screen.queryByRole('button', { name: /Pedir para entrar/ })).toBeNull()
    expect(await pedidosPara(pedidos, 'POST', '/solicitacoes')[0].json()).toEqual({ tipo: 'mensal', peladaId: mensalAchado.id })
    expect(await screen.findByText('Os admins de Pelada de Domingo vão responder.')).toBeDefined()
  })

  it('quem já participa vê Abrir, que leva ao mensal ou ao jogo', async () => {
    simularApi({ ...base, 'GET /peladas': { status: 200, corpo: [{ ...mensalAchado, participo: true }, { ...avulsoAchado, participo: true }] } })
    abrir('/')

    await screen.findByLabelText(CAMPO)
    preencher(CAMPO, 'Pelada')
    expect((await screen.findByRole('link', { name: 'Abrir Pelada de Domingo' })).getAttribute('href')).toBe(`/mensais/${mensalAchado.id}`)
    expect(screen.getByRole('link', { name: 'Abrir Racha de Sábado' }).getAttribute('href')).toBe(`/jogos/${avulsoAchado.id}`)
  })

  it('sem resultado avisa, e Esc fecha', async () => {
    simularApi({ ...base, 'GET /peladas': { status: 200, corpo: [] } })
    abrir('/')

    await screen.findByLabelText(CAMPO)
    preencher(CAMPO, 'Nada')
    expect(await screen.findByText('Nenhuma pelada com esse nome ou código.')).toBeDefined()
    fireEvent.keyDown(screen.getByLabelText(CAMPO), { key: 'Escape' })
    expect(screen.queryByText('Nenhuma pelada com esse nome ou código.')).toBeNull()
  })
})

describe('solicitações pendentes', () => {
  beforeEach(() => {
    congelarRelogio()
    logar()
  })

  it('sem pedido, o painel não aparece', async () => {
    const pedidos = simularApi(base)
    abrir('/')

    await screen.findByLabelText(CAMPO)
    await waitFor(() => expect(pedidosPara(pedidos, 'GET', '/solicitacoes')).toHaveLength(1))
    expect(screen.queryByRole('region', { name: 'Querem entrar' })).toBeNull()
  })

  it('Aceitar e Recusar respondem e tiram o pedido da lista', async () => {
    const respostas = { ...base, 'GET /solicitacoes': { status: 200, corpo: [pedidoDeCaio, pedidoDeDavi] }, 'POST /solicitacoes/s1/aceitar': { status: 204 }, 'POST /solicitacoes/s2/recusar': { status: 204 } }
    const pedidos = simularApi(respostas)
    abrir('/')

    const painel = await screen.findByRole('region', { name: 'Querem entrar' })
    expect(within(painel).getByText('Zagueiro · Mensal Pelada de Domingo')).toBeDefined()
    respostas['GET /solicitacoes'] = { status: 200, corpo: [pedidoDeDavi] }
    clicar('Aceitar Caio')
    expect(await screen.findByText('Caio entrou em Pelada de Domingo.')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Aceitar Caio' })).toBeNull()

    respostas['GET /solicitacoes'] = { status: 200, corpo: [] }
    clicar('Recusar Davi')
    expect(await screen.findByText('Davi não entrou em Racha de Sábado.')).toBeDefined()
    expect(screen.queryByRole('region', { name: 'Querem entrar' })).toBeNull()
    expect(pedidosPara(pedidos, 'POST', '/solicitacoes/s2/recusar')).toHaveLength(1)
  })

  it('se outro admin respondeu antes (409), avisa com a mensagem da API e tira da lista', async () => {
    const respostas = { ...base, 'GET /solicitacoes': { status: 200, corpo: [pedidoDeCaio] as object[] }, 'POST /solicitacoes/s1/aceitar': { status: 409, corpo: { detail: JA_RESPONDIDA } } }
    simularApi(respostas)
    abrir('/')

    await screen.findByRole('button', { name: 'Aceitar Caio' })
    respostas['GET /solicitacoes'] = { status: 200, corpo: [] }
    clicar('Aceitar Caio')
    expect(await screen.findByText(JA_RESPONDIDA)).toBeDefined()
    expect(screen.queryByRole('region', { name: 'Querem entrar' })).toBeNull()
  })

  it('a consulta automática não renova o token; as outras renovam', async () => {
    const renovado = (token: string) => ({ 'X-Token-Renovado': token, 'X-Token-Expira-Em': '2099-01-01T00:00:00Z' })
    const pedidos = simularApi({ ...base, 'GET /contas/perfil': { ...base['GET /contas/perfil'], cabecalhos: renovado('do-perfil') }, 'GET /solicitacoes': { ...base['GET /solicitacoes'], cabecalhos: renovado('da-consulta') } })
    abrir('/jogos')

    await waitFor(() => expect(pedidosPara(pedidos, 'GET', '/solicitacoes')).toHaveLength(1))
    await screen.findByText(/Nenhuma pelada marcada/)
    expect(JSON.parse(localStorage.getItem('futmoleque.sessao')!).token).toBe('do-perfil')
  })
})
