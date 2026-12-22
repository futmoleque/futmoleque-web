import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, preencher, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, jogador, jogoCompleto, logar, perfilCompleto } from '../testes/jogos.ts'

const rota = `/jogos/${jogoCompleto.id}`
const visitante = jogador('v1', 'Zé da Padaria', { nomeCompleto: 'Zé da Padaria', posicao: 'ZAG', origem: 'convidado', semConta: true })
const comoAdmin = { ...jogoCompleto, mensalId: null, nomeDoMensal: null, tipo: 'avulso', souAdministrador: true }
const comVisitante = { ...comoAdmin, jogadores: [...comoAdmin.jogadores, visitante] }

const abrirJogadores = (jogo: object, extras = {}) => {
  logar()
  const pedidos = simularApi({
    'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
    [`GET ${rota}`]: { status: 200, corpo: jogo },
    [`GET ${rota}/sem-conta`]: { status: 200, corpo: [{ usuarioId: 'v2', nome: 'Tonho', posicao: 'GOL' }] },
    [`GET ${rota}/estatisticas`]: { status: 200, corpo: [] },
    ...extras,
  })
  abrir(`${rota}?aba=jogadores`)
  return pedidos
}

const enviados = (pedidos: Request[]) => pedidos.filter((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/sem-conta'))
const dentro = () => screen.findByRole('region', { name: 'Dentro' })
const abrirFolha = async () => {
  fireEvent.click(within(await dentro()).getByRole('button', { name: 'Inserir quem não está no FutMoleque' }))
  return screen.getByRole('dialog', { name: 'Inserir jogador' })
}

describe('jogador sem conta', () => {
  beforeEach(() => congelarRelogio())

  it('o admin insere com nome e posição, e só isso vai para a API', async () => {
    const pedidos = abrirJogadores(comoAdmin, { [`POST ${rota}/sem-conta`]: { status: 200, corpo: comVisitante } })
    const folha = await abrirFolha()

    preencher('Nome', '  Zé  da Padaria ')
    fireEvent.click(within(folha).getByRole('radio', { name: 'Zagueiro' }))
    fireEvent.click(within(folha).getByRole('button', { name: 'Inserir no jogo' }))

    expect(await screen.findByText('Jogador inserido')).toBeDefined()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(await enviados(pedidos)[0].json()).toEqual({ nome: 'Zé da Padaria', posicao: 'ZAG' })
  })

  it('sem nome ou posição, avisa e não chama a API', async () => {
    const pedidos = abrirJogadores(comoAdmin)
    const folha = await abrirFolha()

    preencher('Nome', 'Z')
    fireEvent.click(within(folha).getByRole('button', { name: 'Inserir no jogo' }))

    expect(within(folha).getByText('Escreva o nome, com 2 letras ou mais.')).toBeDefined()
    expect(within(folha).getByText('Escolha a posição.')).toBeDefined()
    expect(enviados(pedidos)).toHaveLength(0)
  })

  it('quem já jogou ali preenche a folha com um toque; o 409 aparece e a folha fica aberta', async () => {
    const pedidos = abrirJogadores(comoAdmin, { [`POST ${rota}/sem-conta`]: { status: 409, corpo: { title: 'Tonho já está no jogo.' } } })
    const folha = await abrirFolha()

    fireEvent.click(await within(folha).findByRole('button', { name: 'Tonho, Goleiro' }))
    fireEvent.click(within(folha).getByRole('button', { name: 'Inserir no jogo' }))

    expect(await within(folha).findByText('Tonho já está no jogo.')).toBeDefined()
    expect(await enviados(pedidos)[0].json()).toEqual({ nome: 'Tonho', posicao: 'GOL' })
  })

  it('na lista vem com o selo, a chave da presença e só a opção de remover', async () => {
    const pedidos = abrirJogadores(comVisitante, { [`PUT ${rota}/jogadores/v1/presenca`]: { status: 200, corpo: comVisitante } })
    const linha = within(await dentro()).getByText('Zé da Padaria').closest('li')!

    expect(within(linha).getByText('Sem conta')).toBeDefined()
    fireEvent.click(within(linha).getByRole('switch', { name: 'Presença de Zé da Padaria' }))
    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT' && pedido.url.endsWith('/v1/presenca'))).toBe(true))
    fireEvent.click(within(linha).getByRole('button', { name: 'Mais ações para Zé da Padaria' }))
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Remover do jogo'])
  })

  it('em Convidar, insere sem sair da tela', async () => {
    abrirJogadores(comoAdmin, { [`POST ${rota}/sem-conta`]: { status: 200, corpo: comVisitante } })
    fireEvent.click(await screen.findByRole('link', { name: 'Convidar jogadores' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Inserir quem não está no FutMoleque' }))
    const folha = screen.getByRole('dialog', { name: 'Inserir jogador' })
    preencher('Nome', 'Zé da Padaria')
    fireEvent.click(within(folha).getByRole('radio', { name: 'Zagueiro' }))
    fireEvent.click(within(folha).getByRole('button', { name: 'Inserir no jogo' }))

    expect(await screen.findByText('Jogador inserido')).toBeDefined()
    expect(screen.getByRole('heading', { name: 'Convidar jogadores', level: 1 })).toBeDefined()
  })

  it('quem não é admin vê o selo, mas não insere', async () => {
    abrirJogadores({ ...comVisitante, souAdministrador: false })

    expect(within(await dentro()).getByText('Sem conta')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Inserir quem não está no FutMoleque' })).toBeNull()
  })
})
