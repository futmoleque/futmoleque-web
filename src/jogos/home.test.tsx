import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, simularApi } from '../testes/apoio.tsx'
import { avulso, congelarRelogio, jogoDoMensal, logar, mensalResumo, perfilCompleto } from '../testes/jogos.ts'
import { dataEHora, rotuloDaDuracao, seloDaPresenca, todoDia } from './formato.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }

const titulosDasSecoes = () => screen.getAllByRole('heading', { level: 2 }).map((titulo) => titulo.textContent)

describe('home do jogador', () => {
  beforeEach(() => congelarRelogio())

  const abrirHome = (mensais: object[], jogos: object[]) => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 200, corpo: mensais }, 'GET /jogos/proximos': { status: 200, corpo: jogos } })
    abrir('/')
  }
  const secao = (name: string) => screen.findByRole('region', { name })

  it('sem mensal nem avulso, explica cada um e deixa criar', async () => {
    abrirHome([], [])

    expect(await screen.findByText(/A pelada fixa da semana/)).toBeDefined()
    expect(await screen.findByText(/Um jogo numa data só/)).toBeDefined()
    expect(titulosDasSecoes()).toEqual(['Mensais', 'Avulsos'])
    expect(screen.getByRole('link', { name: 'Novo mensal' }).getAttribute('href')).toBe('/mensais/novo')
    expect(screen.getByRole('link', { name: 'Novo avulso' }).getAttribute('href')).toBe('/avulsos/novo')
    expect(screen.getByRole('link', { name: 'Ver perfil completo' }).getAttribute('href')).toBe('/perfil')
    expect(screen.getByRole('img', { name: /Nota geral \d+/ })).toBeDefined()
  })

  it('o cartão do mensal abre o mensal e o do avulso, o jogo; o botão leva à ação da vez', async () => {
    abrirHome([mensalResumo], [jogoDoMensal, avulso])

    const mensais = within(await secao('Mensais'))
    expect((await mensais.findByRole('link', { name: /Pelada de Domingo/ })).getAttribute('href')).toBe(`/mensais/${mensalResumo.id}`)
    expect(mensais.getByText('Domingo, 20/12 · 09:00')).toBeDefined()
    expect(mensais.getByText('para o início do jogo')).toBeDefined()
    const avulsos = within(await secao('Avulsos'))
    expect((await avulsos.findByRole('link', { name: /Racha de Sábado/ })).getAttribute('href')).toBe(`/jogos/${avulso.id}`)
    expect(avulsos.queryByText('Pelada de Domingo')).toBeNull()
  })

  it('jogo de um mensal que não é meu aparece em Avulsos; mensal sem jogo avisa', async () => {
    abrirHome([{ ...mensalResumo, id: 'bbbbbbbb-0000-0000-0000-000000000099', nome: 'Pelada Parada', proximoJogo: null }], [jogoDoMensal])

    const mensais = within(await secao('Mensais'))
    expect(await mensais.findByText('Sem jogo agendado')).toBeDefined()
    expect(mensais.getByRole('link', { name: 'Ver mensal' })).toBeDefined()
    expect((await within(await secao('Avulsos')).findByRole('link', { name: /Pelada de Domingo/ })).getAttribute('href')).toBe(`/jogos/${jogoDoMensal.id}`)
  })

  it('o jogo rolando vem primeiro, com o cronômetro', async () => {
    congelarRelogio('2026-12-20T08:35:00-03:00')
    abrirHome([], [jogoDoMensal, { ...avulso, inicio: '2026-12-20T07:30:00-03:00', fim: '2026-12-20T09:00:00-03:00' }])

    const avulsos = within(await secao('Avulsos'))
    expect((await avulsos.findByRole('timer', { name: 'Tempo de jogo' })).textContent).toBe('AO VIVO65:00')
    expect(avulsos.getAllByRole('article')[0].textContent).toContain('Racha de Sábado')
    expect(avulsos.getByText('0h25')).toBeDefined()
  })

  it('o topo não tem busca, sino nem engrenagem; fica o nome com o menu', async () => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 200, corpo: [] }, 'GET /jogos/proximos': { status: 200, corpo: [] } })
    abrir('/')

    expect(await screen.findByRole('button', { name: 'Ana' })).toBeDefined()
    expect(screen.queryByLabelText('Buscar (em breve)')).toBeNull()
    expect(screen.queryByLabelText('Avisos (em breve)')).toBeNull()
    expect(screen.queryByLabelText('Configurações do perfil')).toBeNull()
  })

  it('com a API fora do ar, mostra um erro amigável', async () => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 500 }, 'GET /jogos/proximos': { status: 500 } })
    abrir('/')

    expect((await screen.findAllByRole('alert'))[0].textContent).toContain('Não deu para carregar agora.')
    expect(screen.getAllByRole('button', { name: 'Tentar de novo' }).length).toBeGreaterThan(0)
  })

  it('tem a barra de baixo com Explorar em breve e Minha Cartinha', async () => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 501 }, 'GET /jogos/proximos': { status: 501 } })
    abrir('/cartinha')

    expect(await screen.findByRole('heading', { name: 'Minha cartinha' })).toBeDefined()
    const barra = screen.getByRole('navigation', { name: 'Navegação' })
    expect(within(barra).getByLabelText('Explorar (em breve)').getAttribute('aria-disabled')).toBe('true')
    expect(within(barra).getByRole('link', { name: 'Minha Cartinha' }).getAttribute('href')).toBe('/cartinha')
  })
})

describe('formato dos jogos', () => {
  it('lê data e hora do texto da API, no fuso do jogo', () => {
    expect(dataEHora('2026-12-26T19:30:00-03:00')).toBe('Sábado, 26/12 · 19:30')
  })

  it('escreve as durações e o dia do mensal', () => {
    expect([45, 60, 90, 240].map(rotuloDaDuracao)).toEqual(['45 min', '1 h', '1h30', '4 h'])
    expect(todoDia('domingo')).toBe('Todo domingo')
    expect(todoDia('quarta')).toBe('Toda quarta')
  })

  it('escolhe o selo da presença', () => {
    const lotacao = { confirmados: 9, vagas: 14 }
    expect(seloDaPresenca({ resposta: 'naoVou', posicaoNaEspera: null }, lotacao).texto).toBe('Não vou')
    expect(seloDaPresenca(null, lotacao).texto).toBe('Responda · 9/14 jogadores')
  })
})
