import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir, simularApi } from '../testes/apoio.tsx'
import { avulso, jogoDoMensal, logar, mensalResumo, perfilCompleto } from '../testes/jogos.ts'
import { dataEHora, rotuloDaDuracao, seloDaPresenca, todoDia } from './formato.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }

describe('home do jogador', () => {
  it('com as rotas de jogos ainda em 501, mostra os estados vazios', async () => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 501 }, 'GET /jogos/proximos': { status: 501 } })
    abrir('/')

    expect(await screen.findByText('Nenhuma pelada mensal ativa')).toBeDefined()
    expect(await screen.findByText('Nenhum avulso marcado')).toBeDefined()
    expect(screen.getByText(/Nenhuma pelada marcada/)).toBeDefined()
    expect(screen.getByRole('link', { name: '+ Novo mensal' }).getAttribute('href')).toBe('/mensais/novo')
    expect(screen.getByRole('link', { name: '+ Novo avulso' }).getAttribute('href')).toBe('/avulsos/novo')
    expect(screen.getByRole('link', { name: 'Ver perfil completo' }).getAttribute('href')).toBe('/perfil')
    expect(screen.getByRole('img', { name: /Nota geral \d+/ })).toBeDefined()
  })

  it('lista os mensais, os avulsos e as próximas peladas com o selo da presença', async () => {
    logar()
    simularApi({ ...perfil, 'GET /mensais': { status: 200, corpo: [mensalResumo] }, 'GET /jogos/proximos': { status: 200, corpo: [jogoDoMensal, avulso] } })
    abrir('/')

    const mensais = await screen.findByRole('region', { name: 'Mensais' })
    expect((await within(mensais).findByRole('link', { name: /Pelada de Domingo/ })).getAttribute('href')).toBe(`/mensais/${mensalResumo.id}`)
    expect(within(screen.getByRole('region', { name: 'Avulsos' })).getByText('Racha de Sábado')).toBeDefined()

    const proximas = screen.getByRole('region', { name: 'Próximas peladas' })
    expect(within(proximas).getByText('Domingo, 20/12 · 09:00')).toBeDefined()
    expect(within(proximas).getByText('Confirmado · 14/14 jogadores')).toBeDefined()
    expect(within(proximas).getByText('Na espera (2º)')).toBeDefined()
    expect(within(proximas).getAllByRole('link', { name: 'Ver detalhes da pelada' })[0].getAttribute('href')).toBe(`/jogos/${jogoDoMensal.id}`)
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
