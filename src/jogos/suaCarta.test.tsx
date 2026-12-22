import { screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoCompleto, jogoDoMensal, logar, numerosDe, perfilCompleto } from '../testes/jogos.ts'

const { mensalId } = jogoDoMensal
const rotaDoJogo = `/jogos/${jogoDoMensal.id}`
const totais = { partidas: 3, estatisticas: { gols: 5, assistencias: 2, defesas: 0, desarmes: 9 } }
const linha = (usuarioId: string, gols: number) => ({
  usuarioId, nome: 'Ana', nomeCompleto: 'Ana Souza', fotoAtualizadaEm: null, posicao: 'MEI', gols, assistencias: 1, defesas: 0, desarmes: 4, avaliou: false,
})

const abrirCom = (rota: string, respostas: Record<string, object>) => {
  logar()
  const corpos = { 'GET /contas/perfil': perfilCompleto, 'GET /jogos/meus-totais': totais, ...respostas }
  const pedidos = simularApi(Object.fromEntries(Object.entries(corpos).map(([chave, corpo]) => [chave, { status: 200, corpo }])))
  abrir(rota)
  return pedidos
}
const abrirJogo = (mudancas: object, sumula: object[] = []) => abrirCom(rotaDoJogo, { [`GET ${rotaDoJogo}`]: { ...jogoCompleto, ...mudancas }, [`GET ${rotaDoJogo}/estatisticas`]: sumula })
const pediu = (pedidos: Request[], fim: string) => pedidos.some(({ url }) => url.endsWith(fim))

const avulsoSolto = { mensalId: null, nomeDoMensal: null, tipo: 'avulso', minhaPresenca: { resposta: 'vou', posicaoNaEspera: null } }

describe('sua carta no mensal e no jogo', () => {
  beforeEach(() => congelarRelogio())

  it('no mensal: a carta ao lado do jogo e a soma só dele, sem repetir os atributos', async () => {
    const { data: _data, horarioInicio: _horario, ...dados } = dadosDoJogo
    const pedidos = abrirCom(`/mensais/${mensalId}`, {
      [`GET /mensais/${mensalId}`]: {
        id: mensalId, ...dados, precoMensal: 80, horarios: [], fuso: 'America/Sao_Paulo', organizador: 'Ana', meuPapel: 'mensalista', souAdministrador: false,
        mensalistas: 12, codigoConvite: null, proximoJogo: jogoDoMensal, ultimosJogos: [],
      },
    })

    expect(await screen.findByRole('heading', { name: 'Seus números · neste mensal, 3 jogos' })).toBeDefined()
    const secao = within(screen.getByRole('region', { name: /^(Próximo jogo|Última partida|Jogo em andamento)/ }))
    const cartinha = secao.getByRole('figure')
    expect(secao.getByRole('article').nextElementSibling).toBe(cartinha)
    expect(screen.queryByRole('list', { name: 'Atributos' })).toBeNull()
    expect(numerosDe('Seus números neste mensal, 3 jogos')).toEqual(['Gols5', 'Assist.2', 'Def.0', 'Des.9'])
    expect(pediu(pedidos, `/meus-totais?mensalId=${mensalId}`)).toBe(true)
  })

  it.each(['mensal', 'avulso'])('no jogo %s de um mensal: sem a carta, que fica na página do mensal', async (tipo) => {
    const pedidos = abrirJogo({ tipo })

    await screen.findByRole('region', { name: 'Detalhes do jogo' })
    expect(screen.queryByRole('region', { name: /^Sua carta/ })).toBeNull()
    expect(pediu(pedidos, '/estatisticas')).toBe(false)
  })

  it('no avulso solto: a carta no alto, com os meus números só daquele jogo', async () => {
    const pedidos = abrirJogo(avulsoSolto, [linha('u2', 8), linha(perfilCompleto.id, 2)])

    expect(await screen.findByRole('heading', { name: 'Sua carta · neste jogo' })).toBeDefined()
    expect(await screen.findByText('2', { selector: 'dd' })).toBeDefined()
    const carta = screen.getByRole('region', { name: /^Sua carta/ })
    expect(carta.compareDocumentPosition(screen.getByRole('region', { name: 'Momento do jogo' })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Atributos' })).toBeNull()
    expect(numerosDe('Seus números neste jogo')).toEqual(['Gols2', 'Assist.1', 'Def.0', 'Des.4'])
    expect(pedidos.some(({ url }) => url.includes('meus-totais'))).toBe(false)
  })

  it('no avulso solto sem nada lançado para mim: tudo zero', async () => {
    abrirJogo(avulsoSolto, [linha('u2', 8)])

    expect(await screen.findAllByText('0', { selector: '.totais-do-jogo dd' })).toHaveLength(4)
  })

  it.each([
    ['fora', { resposta: 'naoVou', posicaoNaEspera: null }],
    ['na espera', { resposta: 'vou', posicaoNaEspera: 1 }],
    ['sem convite', null],
  ])('no avulso solto, quem está %s não vê a seção', async (_, minhaPresenca) => {
    const pedidos = abrirJogo({ ...avulsoSolto, minhaPresenca })

    await screen.findByRole('region', { name: 'Detalhes do jogo' })
    expect(screen.queryByRole('region', { name: /^Sua carta/ })).toBeNull()
    expect(pediu(pedidos, '/estatisticas')).toBe(false)
  })
})
