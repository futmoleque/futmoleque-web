import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { notaGeral } from '../cartinha/notas.ts'
import { abrir, simularApi } from '../testes/apoio.tsx'
import { avulso, congelarRelogio, jogoDoMensal, logar, mensalResumo, numerosDe, perfilCompleto } from '../testes/jogos.ts'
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
  const carta = (tipo: string, premios: [string, number][], mudancas: object = {}) => ({
    tipo,
    premios: premios.map(([premio, valor]) => ({ premio, valor, origem: 'Pelada de Domingo' })),
    nota: 8.5,
    estatisticas: { gols: 3, assistencias: 1, defesas: 0, desarmes: 2 },
    valeAte: '2026-12-30T12:00:00-03:00',
    ...mudancas,
  })
  const abrirComCarta = (minhaCarta: object) => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 200, corpo: [] }, 'GET /jogos/proximos': { status: 200, corpo: [] }, 'GET /jogos/minha-carta': { status: 200, corpo: minhaCarta } })
    abrir('/')
  }
  const geral = String(notaGeral(perfilCompleto.atributos, 'MEI'))
  const premiosEscritos = async () => within(await screen.findByRole('list', { name: 'O que você ganhou' })).getAllByRole('listitem').map((item) => item.textContent)
  const parteDaCarta = (nome: string, parte: string) => screen.getByRole('figure', { name: nome }).querySelector(`.cartinha__${parte}`)!.textContent

  it('com prêmios da partida, a carta fica inform com todos escritos embaixo', async () => {
    abrirComCarta(carta('inform', [['melhorDaPartida', 8.5], ['artilheiro', 3]]))

    expect(await premiosEscritos()).toEqual(['Melhor da partida', 'Artilheiro'])
    expect(parteDaCarta('Inform bronze: Ana', 'geral')).toBe(geral)
    expect(parteDaCarta('Inform bronze: Ana', 'nota')).toBe('8,5 Nota')
    expect(parteDaCarta('Inform bronze: Ana', 'atributos')).toBe('GOL3AST1DEF0DES2')
    expect(screen.queryByRole('figure', { name: /^Cartinha/ })).toBeNull()
  })

  it('prêmio só de estatística e sem nota: a carta fica com o geral, sem o selo da nota', async () => {
    abrirComCarta(carta('inform', [['garcom', 4]], { nota: null }))

    expect(await premiosEscritos()).toEqual(['Garçom'])
    expect(parteDaCarta('Inform bronze: Ana', 'geral')).toBe(geral)
    expect(screen.getByRole('figure', { name: 'Inform bronze: Ana' }).querySelector('.cartinha__nota')).toBeNull()
    expect(parteDaCarta('Inform bronze: Ana', 'rodape')).toBe('Garçom')
  })

  it('o melhor do mês manda na carta e soma os da partida, sem repetir', async () => {
    abrirComCarta(carta('mes', [['melhorDoMes', 9], ['melhorDoMes', 8], ['xerife', 6]]))

    expect(await premiosEscritos()).toEqual(['Melhor do mês', 'Xerife'])
    expect(screen.getByRole('figure', { name: 'Melhores do mês: Ana' })).toBeDefined()
  })

  it('o pior da partida fica só com a Bola Bucha', async () => {
    abrirComCarta(carta('bolaBucha', [['bolaBucha', 2]]))

    expect(await premiosEscritos()).toEqual(['Bola Bucha'])
    expect(screen.getByRole('figure', { name: 'Bola Bucha · O pior da partida: Ana' })).toBeDefined()
  })

  it.each([
    ['sem prêmio valendo', { status: 200, corpo: { tipo: 'base', premios: [], nota: null, estatisticas: null, valeAte: null } }],
    ['sem resposta da API', { status: 500 }],
  ])('%s, a carta é a base', async (_, resposta) => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 200, corpo: [] }, 'GET /jogos/proximos': { status: 200, corpo: [] }, 'GET /jogos/minha-carta': resposta })
    abrir('/')

    await screen.findByText(/A pelada fixa da semana/)
    expect(screen.getAllByRole('figure')).toHaveLength(1)
    expect(screen.queryByRole('list', { name: 'O que você ganhou' })).toBeNull()
  })

  it.each([
    [3, 'Seus números · 3 jogos'],
    [1, 'Seus números · 1 jogo'],
    [0, 'Seus números · nenhum jogo ainda'],
  ])('mostra a soma de todos os jogos (%i) sem tirar os atributos', async (partidas, titulo) => {
    logar()
    const pedidos = simularApi({ ...perfil, 'GET /jogos/meus-totais': { status: 200, corpo: { partidas, estatisticas: { gols: 7, assistencias: 4, defesas: 0, desarmes: 12 } } } })
    abrir('/')

    expect(await screen.findByRole('heading', { name: titulo })).toBeDefined()
    expect(numerosDe('Seus números em todos os jogos')).toEqual(['Gols7', 'Assist.4', 'Def.0', 'Des.12'])
    expect(within(screen.getByRole('list', { name: 'Atributos' })).getAllByRole('listitem')).toHaveLength(5)
    expect(new URL(pedidos.find(({ url }) => url.includes('meus-totais'))!.url).search).toBe('')
  })

  it('sem resposta dos totais, um traço em cada número', async () => {
    abrirHome([], [])

    await screen.findByText(/A pelada fixa da semana/)
    expect(numerosDe('Seus números em todos os jogos')).toEqual(['Gols–', 'Assist.–', 'Def.–', 'Des.–'])
  })

  const secao = (name: string) => screen.findByRole('region', { name })

  it('sem mensal nem avulso, explica cada um e deixa criar', async () => {
    abrirHome([], [])

    expect(await screen.findByText(/A pelada fixa da semana/)).toBeDefined()
    expect(await screen.findByText(/Um jogo numa data só/)).toBeDefined()
    expect(titulosDasSecoes()).toEqual(['Seus números ', 'Mensais', 'Avulsos'])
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
