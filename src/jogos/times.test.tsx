import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, jogador, jogoCompleto, logar, perfilCompleto } from '../testes/jogos.ts'
import { falaDoCartao } from './falaDoCartao.ts'
import { agruparPorTime, corpoDosTimes, maximoDeTimes, quantidadeSugerida, textoDosTimes } from './times.ts'

const rota = `/jogos/${jogoCompleto.id}`
const quatro = [
  jogador('u1', 'Ana', { origem: 'organizador', administrador: true }),
  jogador('u2', 'Bruno', { posicao: 'GOL' }),
  jogador('u3', 'Caio'),
  jogador('v1', 'Zé', { nomeCompleto: 'Zé', origem: 'convidado', semConta: true }),
]
const jogo = { ...jogoCompleto, souAdministrador: true, jogadores: [...quatro, jogador('u5', 'Edu', { resposta: 'naoVou' })] }
const TIMES: Record<string, number> = { u1: 1, u2: 1, u3: 2 }
/** Ana e Bruno no Time A, Caio no B; Zé entrou depois. */
const comTimes = { ...jogo, jogadores: jogo.jogadores.map((item) => ({ ...item, time: TIMES[item.id] ?? null })) }

const abrirTela = (caminho: string, corpo: object = jogo, extras = {}) => {
  logar()
  const pedidos = simularApi({
    'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
    [`GET ${rota}`]: { status: 200, corpo },
    [`GET ${rota}/estatisticas`]: { status: 200, corpo: [] },
    [`POST ${rota}/times/sortear`]: { status: 200, corpo: { times: [{ numero: 1, jogadores: ['u2', 'v1'] }, { numero: 2, jogadores: ['u1', 'u3'] }] } },
    [`PUT ${rota}/times`]: { status: 200, corpo: comTimes },
    ...extras,
  })
  abrir(caminho)
  return pedidos
}

const nomesEm = (time: string) =>
  within(screen.getByRole('region', { name: time }))
    .queryAllByRole('button')
    .map((botao) => botao.getAttribute('aria-label')!.replace('Trocar o time de ', ''))
const salvos = (pedidos: Request[]) => pedidos.filter((pedido) => pedido.method === 'PUT' && pedido.url.endsWith('/times'))

describe('contas dos times', () => {
  it('sugere confirmados ÷ jogadores por lado, entre 2 e 6 e nunca mais que os confirmados', () => {
    expect(quantidadeSugerida(18, 6)).toBe(3)
    expect(quantidadeSugerida(5, 6)).toBe(2)
    expect(quantidadeSugerida(60, 5)).toBe(6)
    expect(maximoDeTimes(4)).toBe(4)
    expect(maximoDeTimes(20)).toBe(6)
  })

  it('agrupa por time com "Sem time" no fim, e não agrupa sem times', () => {
    const itens = [{ id: 'a', time: 2 }, { id: 'b', time: null }, { id: 'c', time: '1' }]
    expect(agruparPorTime(itens)?.map(({ titulo, itens: dele }) => [titulo, dele.map(({ id }) => id)])).toEqual([
      ['Time A', ['c']],
      ['Time B', ['a']],
      ['Sem time', ['b']],
    ])
    expect(agruparPorTime([{ time: null }])).toBeNull()
  })

  it('o corpo segue a ordem dos times, guarda o time vazio do meio e fica vazio sem ninguém', () => {
    expect(corpoDosTimes({ a: 3, b: 1, saiu: 2 }, 3, ['a', 'b'])).toEqual({ times: [{ jogadores: ['b'] }, { jogadores: [] }, { jogadores: ['a'] }] })
    expect(corpoDosTimes({}, 2, ['a', 'b'])).toEqual({ times: [] })
  })

  it('o texto traz cada time e o link', () => {
    expect(textoDosTimes(comTimes as never, 'https://exemplo/jogos/1')).toBe(
      ['⚽ Pelada de Domingo', 'Time A (2)\n• Ana\n• Bruno', 'Time B (1)\n• Caio', 'Sem time (1)\n• Zé', 'https://exemplo/jogos/1'].join('\n\n'),
    )
  })
})

describe('separar times', () => {
  beforeEach(() => congelarRelogio())

  it('da aba Jogadores: sorteia, troca um jogador com toque, salva e volta com Dentro por time', async () => {
    const pedidos = abrirTela(`${rota}?aba=jogadores`)
    fireEvent.click(await screen.findByRole('link', { name: 'Separar times' }))
    expect(nomesEm('Sem time')).toEqual(['Ana', 'Bruno', 'Caio', 'Zé'])

    clicar('Sortear')
    await waitFor(() => expect(nomesEm('Time A')).toEqual(['Bruno', 'Zé']))
    expect(salvos(pedidos)).toHaveLength(0)
    expect(screen.getByRole('button', { name: 'Sortear de novo' })).toBeDefined()

    clicar('Trocar o time de Zé')
    const folha = screen.getByRole('dialog', { name: 'Time de Zé' })
    expect(within(folha).getByRole('button', { name: 'Time A' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(within(folha).getByRole('button', { name: 'Time B' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(nomesEm('Time B')).toEqual(['Ana', 'Caio', 'Zé'])

    clicar('Salvar times')
    expect(await screen.findByText('Times salvos')).toBeDefined()
    expect(await salvos(pedidos)[0].json()).toEqual({ times: [{ jogadores: ['u2'] }, { jogadores: ['u1', 'u3', 'v1'] }] })
    expect((await screen.findByRole('tab', { name: 'Jogadores' })).getAttribute('aria-selected')).toBe('true')
  })

  it('manda a quantidade escolhida; não dá mais times que confirmados; menos times deixa os de fora sem time', async () => {
    const pedidos = abrirTela(`${rota}/times`, comTimes)
    expect(((await screen.findByRole('radio', { name: '5' })) as HTMLInputElement).disabled).toBe(true)

    fireEvent.click(screen.getByRole('radio', { name: '3' }))
    clicar('Trocar o time de Ana')
    clicar('Time C')
    expect(nomesEm('Time C')).toEqual(['Ana'])
    fireEvent.click(screen.getByRole('radio', { name: '2' }))
    expect(nomesEm('Sem time')).toEqual(['Ana', 'Zé'])

    clicar('Sortear de novo')
    await waitFor(() => expect(pedidos.some((pedido) => pedido.url.endsWith('/sortear'))).toBe(true))
    expect(await pedidos.find((pedido) => pedido.url.endsWith('/sortear'))!.json()).toEqual({ quantidade: 2 })
  })

  it('tirar todos dos times e salvar desfaz (lista vazia)', async () => {
    const pedidos = abrirTela(`${rota}/times`, comTimes)
    await screen.findByRole('region', { name: 'Time A' })
    for (const nome of ['Ana', 'Bruno', 'Caio']) {
      clicar(`Trocar o time de ${nome}`)
      clicar('Sem time')
    }
    clicar('Salvar times')

    expect(await screen.findByText('Times desfeitos')).toBeDefined()
    expect(await salvos(pedidos)[0].json()).toEqual({ times: [] })
  })

  it('se a API recusar, avisa e fica na tela com o que foi montado', async () => {
    abrirTela(`${rota}/times`, comTimes, { [`PUT ${rota}/times`]: { status: 409, corpo: { title: 'O jogo já terminou.' } } })
    await screen.findByRole('region', { name: 'Time A' })
    clicar('Salvar times')

    expect(await screen.findByText('O jogo já terminou.')).toBeDefined()
    expect(nomesEm('Time A')).toEqual(['Ana', 'Bruno'])
  })

  it('só o admin separa: os outros vão para a aba Jogadores, onde veem e compartilham os times', async () => {
    const copiar = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText: copiar } })
    abrirTela(`${rota}/times`, { ...comTimes, souAdministrador: false })
    const dentro = await screen.findByRole('region', { name: 'Dentro' })

    expect(within(within(dentro).getByRole('list', { name: 'Time A' })).getAllByRole('listitem')).toHaveLength(2)
    expect(within(within(dentro).getByRole('list', { name: 'Sem time' })).getByText('Zé')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Separar times' })).toBeNull()
    clicar('Compartilhar times')
    await waitFor(() => expect(copiar).toHaveBeenCalledWith(expect.stringContaining('Time A (2)\n• Ana\n• Bruno')))
  })

  it('com menos de 2 confirmados, a barra diz o que falta', async () => {
    abrirTela(`${rota}?aba=jogadores`, { ...jogo, jogadores: quatro.slice(0, 1) })

    expect(await screen.findByText('Separar times: faltam confirmados')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Separar times' })).toBeNull()
  })

  it('a súmula do admin vem agrupada por time', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    abrirTela(`${rota}?aba=estatisticas`, { ...comTimes, situacao: 'emAndamento' })
    const sumula = await screen.findByRole('region', { name: 'Súmula' })

    expect(within(await within(sumula).findByRole('list', { name: 'Time B' })).getByText('Caio')).toBeDefined()
    expect(within(sumula).getByRole('heading', { name: 'Time A 2' })).toBeDefined()
  })
})

describe('cartão do admin antes do jogo', () => {
  const antes = { tipo: 'antes', falta: 600_000 } as const

  it('leva a Sortear times com 2 confirmados ou mais; senão, e para os outros, aos jogadores', () => {
    expect(falaDoCartao({ id: 'j1', souAdministrador: true, confirmados: 2 }, antes)).toMatchObject({ botao: 'Sortear times', para: '/jogos/j1/times' })
    expect(falaDoCartao({ id: 'j1', souAdministrador: true, confirmados: 1 }, antes)).toMatchObject({ botao: 'Ver jogadores', para: '/jogos/j1?aba=jogadores' })
    expect(falaDoCartao({ id: 'j1', souAdministrador: false, confirmados: 9 }, antes)).toMatchObject({ botao: 'Ver jogadores', para: '/jogos/j1?aba=jogadores' })
  })
})
