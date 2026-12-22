import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { avulso, congelarRelogio, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'

const publicada = { fase: 'publicada', votacaoAbreEm: '2026-12-05T22:00:00-03:00', terminaEm: '2026-12-06T22:00:00-03:00', publicadaEm: '2026-12-06T22:00:00-03:00' }
const emVotacao = { fase: 'aberta', votacaoAbreEm: '2026-12-19T11:00:00-03:00', terminaEm: '2026-12-20T11:00:00-03:00', publicadaEm: null }

const anterior = (id: string, nome: string, mudancas: object = {}, minhaNota: number | null = 8.5) => ({
  jogo: { ...avulso, id, nome, inicio: '2026-12-05T20:00:00-03:00', fim: '2026-12-05T21:30:00-03:00', situacao: 'finalizado', avaliacao: publicada, souParticipante: true, ...mudancas },
  minhasEstatisticas: { gols: 3, assistencias: 1, defesas: 0, desarmes: 2 },
  minhaNota,
})

describe('jogos anteriores', () => {
  beforeEach(() => {
    congelarRelogio()
    logar()
  })

  const simular = (jogos: object[], proximos: object[] = [], temMais = false) =>
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
      'GET /mensais': { status: 200, corpo: [] },
      'GET /jogos/proximos': { status: 200, corpo: proximos },
      'GET /jogos/anteriores': { status: 200, corpo: { jogos, temMais } },
    })
  const secao = async (name: string) => within(await screen.findByRole('region', { name }))

  it('na home, o próximo avulso vem primeiro e depois os 5 últimos, sem repetir', async () => {
    const antigos = [avulso.id, 'a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((id) => anterior(id, `Racha ${id}`))
    const pedidos = simular(antigos, [avulso])
    abrir('/')

    const avulsos = await secao('Avulsos')
    await avulsos.findByText('Racha a1')
    expect(avulsos.getAllByRole('article').map((cartao) => cartao.querySelector('strong')?.textContent)).toEqual([avulso.nome, 'Racha a1', 'Racha a2', 'Racha a3', 'Racha a4', 'Racha a5'])
    expect(avulsos.getAllByRole('link', { name: /Ver resultados/ })[0].getAttribute('href')).toBe('/jogos/a1/resultados')
    expect(avulsos.getByRole('link', { name: 'Ver todos os jogos' }).getAttribute('href')).toBe('/jogos')
    expect(pedidos.some(({ url }) => url.includes('/jogos/anteriores?soAvulsos=true'))).toBe(true)
  })

  it('em Meus jogos, cada anterior traz os números, a nota, as estatísticas e o resultado da votação', async () => {
    simular([anterior('a1', 'Racha Antigo'), anterior('a2', 'Pelada do ano passado', { ...jogoDoMensal, id: 'a2', nome: 'Pelada do ano passado', inicio: '2025-12-17T20:00:00-03:00', avaliacao: publicada }, null)], [avulso])
    abrir('/jogos')

    expect(await (await secao('Próximas peladas')).findByText(avulso.nome)).toBeDefined()
    const anteriores = await secao('Jogos anteriores')
    expect(await anteriores.findByText('Racha Antigo')).toBeDefined()
    const numeros = (nome: string) => [...anteriores.getByLabelText(`Seus números em ${nome}`).querySelectorAll('dd')].map((dd) => dd.textContent)
    expect(numeros('Racha Antigo')).toEqual(['3', '1', '0', '2', '8,5'])
    expect(numeros('Pelada do ano passado').at(-1)).toBe('–')
    expect(anteriores.getByText('Sábado, 05/12 · 20:00')).toBeDefined()
    expect(anteriores.getByText('Quarta, 17/12 · 20:00 · 2025')).toBeDefined()
    expect(anteriores.getByRole('link', { name: 'Estatísticas de Racha Antigo' }).getAttribute('href')).toBe('/jogos/a1?aba=estatisticas')
    expect(anteriores.getByRole('link', { name: 'Resultado da votação de Racha Antigo' }).getAttribute('href')).toBe('/jogos/a1/resultados')
  })

  it('mostra 3 próximas e abre o resto a pedido', async () => {
    simular([], ['p1', 'p2', 'p3', 'p4'].map((id) => ({ ...avulso, id, nome: `Próxima ${id}` })))
    abrir('/jogos')

    const proximas = await secao('Próximas peladas')
    await proximas.findByText('Próxima p3')
    expect(proximas.queryByText('Próxima p4')).toBeNull()
    clicar('Ver as 4 próximas')
    expect(proximas.getByText('Próxima p4')).toBeDefined()
    expect(proximas.queryByRole('button')).toBeNull()
  })

  it('antes do ranking, avisa que ainda não há resultado', async () => {
    simular([anterior('a1', 'Racha de Hoje', { avaliacao: emVotacao, fim: '2026-12-19T11:00:00-03:00' }, null)])
    abrir('/jogos')

    expect(await screen.findByText('Sem resultado ainda')).toBeDefined()
    expect(screen.queryByRole('link', { name: /Resultado da votação/ })).toBeNull()
  })

  it('Ver mais antigos busca a página seguinte; sem mais páginas, não há botão', async () => {
    const pedidos = simular([anterior('a1', 'Racha Antigo')], [], true)
    abrir('/jogos')
    await screen.findByText('Racha Antigo')
    clicar('Ver mais antigos')
    expect((await screen.findAllByText('Racha Antigo')).length).toBeGreaterThan(0)
    await screen.findByRole('button', { name: 'Ver mais antigos' })
    expect(pedidos.some(({ url }) => url.includes('/jogos/anteriores?pagina=2'))).toBe(true)
  })

  it('sem nenhum jogo, explica o que vai aparecer', async () => {
    simular([])
    abrir('/jogos')

    expect(await screen.findByText(/Os jogos que você jogar ficam aqui/)).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Ver mais antigos' })).toBeNull()
  })
})
