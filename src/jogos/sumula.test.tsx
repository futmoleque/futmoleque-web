import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, jogador, jogoCompleto, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { iniciar, lerCronometro, pausar, PARADO, salvarCronometro, tempoDe } from './cronometroDaPartida.ts'
import { limitar, linhasDaSumula, totaisDaSumula } from './sumula.ts'

const rotaDoJogo = `/jogos/${jogoDoMensal.id}`
const chaveDoCronometro = `futmoleque.cronometro.${jogoDoMensal.id}`
const AS_10H = Date.parse('2026-12-20T10:00:00-03:00')

const jogo = {
  ...jogoCompleto,
  situacao: 'emAndamento',
  souOrganizador: true,
  souAdministrador: true,
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
  jogadores: [...jogoCompleto.jogadores, jogador('u3', 'Caio', { posicaoNaEspera: 1 }), jogador('u5', 'Edu', { resposta: 'naoVou' })],
}

const linha = (usuarioId: string, nome: string, valores: Partial<Record<'gols' | 'assistencias' | 'defesas' | 'desarmes', number>> = {}) => ({
  usuarioId,
  nome,
  nomeCompleto: `${nome} Silva`,
  semConta: false,
  time: null,
  fotoAtualizadaEm: null,
  posicao: 'MEI' as const,
  gols: 0,
  assistencias: 0,
  defesas: 0,
  desarmes: 0,
  avaliou: false,
  ...valores,
})

const sumula = [linha('u1', 'Ana', { gols: 2, assistencias: 1 }), linha('u2', 'Bruno', { defesas: 30 })]

const abrirSumula = (corpo: object = jogo, extras = {}, aba = 'estatisticas') => {
  logar()
  const pedidos = simularApi({
    'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
    [`GET ${rotaDoJogo}`]: { status: 200, corpo },
    [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: sumula },
    ...extras,
  })
  abrir(`${rotaDoJogo}?aba=${aba}`)
  return pedidos
}

/** O PUT da súmula devolve a súmula com o corpo mandado (como a API), depois de registrar o pedido. */
function ecoarSumula() {
  const registrar = globalThis.fetch
  vi.stubGlobal('fetch', async (pedido: Request) => {
    const resposta = await registrar(pedido.clone())
    const caminho = new URL(pedido.url).pathname
    if (pedido.method !== 'PUT' || !caminho.includes('/estatisticas/')) return resposta
    const usuarioId = caminho.split('/').pop()!
    const corpo = (await pedido.json()) as object
    const nova = sumula.map((atual) => (atual.usuarioId === usuarioId ? { ...atual, ...corpo } : atual))
    return new Response(JSON.stringify(nova), { status: 200, headers: { 'Content-Type': 'application/json' } })
  })
}

const contador = (rotulo: string) => screen.getByRole('group', { name: rotulo })
const valorDe = (rotulo: string) => contador(rotulo).querySelector('output')!.textContent
const botao = (rotulo: string, sinal: 'mais' | 'menos') => within(contador(rotulo)).getByRole('button', { name: `${rotulo}: ${sinal} 1` })
const putsDa = (pedidos: Request[]) => pedidos.filter((pedido) => pedido.method === 'PUT')
const totais = () => [...screen.getByLabelText('Totais do jogo').querySelectorAll('dd')].map((valor) => valor.textContent)

describe('súmula ao vivo', () => {
  beforeEach(() => congelarRelogio('2026-12-20T10:00:00-03:00'))

  it('admin vê os totais e, por confirmado, os quatro contadores', async () => {
    abrirSumula()

    expect(await screen.findByRole('group', { name: 'Gols de Ana' })).toBeDefined()
    expect(valorDe('Gols de Ana')).toBe('2')
    expect(valorDe('Defesas de Bruno')).toBe('30')
    expect(totais()).toEqual(['2', '1', '30', '0'])
    expect([...screen.getByLabelText('Totais do jogo').querySelectorAll('dt')].map((nome) => nome.textContent)).toEqual(['Gols', 'Assist.', 'Def.', 'Des.'])
    // Na espera e "não vou" ficam fora da súmula.
    expect(screen.queryByRole('group', { name: 'Gols de Caio' })).toBeNull()
    expect(screen.queryByRole('group', { name: 'Gols de Edu' })).toBeNull()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('quem não é admin vê a tabela só para ler', async () => {
    abrirSumula({ ...jogo, souOrganizador: false, souAdministrador: false })

    const linhaDaAna = within(await screen.findByRole('table')).getByText('Ana').closest('tr')!
    expect([...linhaDaAna.querySelectorAll('td')].map((celula) => celula.textContent)).toEqual(['2', '1', '0', '0'])
    expect(screen.queryByRole('button', { name: /mais 1|Corrigir/ })).toBeNull()
    expect(screen.queryByRole('timer', { name: 'Tempo marcado' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Encerrar partida' })).toBeNull()
  })

  it('+ e − gravam o valor certo e a resposta vai para a tela', async () => {
    const pedidos = abrirSumula()
    ecoarSumula()
    await screen.findByRole('group', { name: 'Gols de Ana' })

    fireEvent.click(botao('Gols de Ana', 'mais'))
    expect(valorDe('Gols de Ana')).toBe('3')
    await waitFor(() => expect(putsDa(pedidos)).toHaveLength(1))
    expect(new URL(putsDa(pedidos)[0].url).pathname).toBe(`${rotaDoJogo}/estatisticas/u1`)
    expect(await putsDa(pedidos)[0].json()).toEqual({ gols: 3, assistencias: 1, defesas: 0, desarmes: 0 })

    fireEvent.click(botao('Assistências de Ana', 'menos'))
    await waitFor(() => expect(putsDa(pedidos)).toHaveLength(2))
    expect(await putsDa(pedidos)[1].json()).toEqual({ gols: 3, assistencias: 0, defesas: 0, desarmes: 0 })
    await waitFor(() => expect(valorDe('Assistências de Ana')).toBe('0'))
  })

  it('respeita 0 e 30: os botões travam nos limites e nada vai para a API', async () => {
    const pedidos = abrirSumula()
    await screen.findByRole('group', { name: 'Gols de Bruno' })

    expect((botao('Gols de Bruno', 'menos') as HTMLButtonElement).disabled).toBe(true)
    expect((botao('Defesas de Bruno', 'mais') as HTMLButtonElement).disabled).toBe(true)
    fireEvent.click(botao('Gols de Bruno', 'menos'))
    fireEvent.click(botao('Defesas de Bruno', 'mais'))
    expect(putsDa(pedidos)).toHaveLength(0)
    expect(limitar(-1)).toBe(0)
    expect(limitar(31)).toBe(30)
  })

  it('toques rápidos no mesmo jogador: um PUT por vez, o último valor no fim', async () => {
    const pedidos = abrirSumula()
    ecoarSumula()
    await screen.findByRole('group', { name: 'Desarmes de Bruno' })

    fireEvent.click(botao('Desarmes de Bruno', 'mais'))
    fireEvent.click(botao('Desarmes de Bruno', 'mais'))
    fireEvent.click(botao('Desarmes de Bruno', 'mais'))
    expect(valorDe('Desarmes de Bruno')).toBe('3')

    await waitFor(() => expect(putsDa(pedidos)).toHaveLength(2))
    const corpos = await Promise.all(putsDa(pedidos).map((pedido) => pedido.json()))
    expect(corpos.map((corpo) => corpo.desarmes)).toEqual([1, 3])
    await waitFor(() => expect(valorDe('Desarmes de Bruno')).toBe('3'))
  })

  it.each([
    [501, /ainda não grava no servidor/],
    [409, /Os admins estão fechando as estatísticas/],
  ])('erro %i desfaz o toque e avisa no lugar', async (status, mensagem) => {
    abrirSumula(jogo, { [`PUT ${rotaDoJogo}/estatisticas/u1`]: { status, corpo: { detail: 'Os admins estão fechando as estatísticas.' } } })
    await screen.findByRole('group', { name: 'Gols de Ana' })

    fireEvent.click(botao('Gols de Ana', 'mais'))
    expect(valorDe('Gols de Ana')).toBe('3')
    expect((await screen.findByRole('alert')).textContent).toMatch(mensagem)
    expect(valorDe('Gols de Ana')).toBe('2')
  })

  it('GET da súmula em 501 (back em implementação): os confirmados aparecem zerados', async () => {
    abrirSumula(jogo, { [`GET ${rotaDoJogo}/estatisticas`]: { status: 501 } })

    expect(await screen.findByRole('group', { name: 'Gols de Bruno' })).toBeDefined()
    expect(valorDe('Gols de Ana')).toBe('0')
    expect(totais()).toEqual(['0', '0', '0', '0'])
  })

  it('Adicionar jogador leva à tela de convidar durante o jogo', async () => {
    abrirSumula()

    fireEvent.click(await screen.findByRole('link', { name: 'Adicionar jogador' }))
    expect(await screen.findByRole('heading', { name: 'Convidar jogadores' })).toBeDefined()
    expect(screen.getByLabelText('Buscar por apelido ou nome')).toBeDefined()
  })

  it('depois do fim, o admin corrige pela folha do jogador; sem cronômetro nem Encerrar partida', async () => {
    congelarRelogio('2026-12-20T11:30:00-03:00')
    const pedidos = abrirSumula({ ...jogo, situacao: 'finalizado', avaliacao: { fase: 'aberta', votacaoAbreEm: '2026-12-20T11:00:00-03:00', terminaEm: '2026-12-21T11:00:00-03:00', publicadaEm: null } })
    ecoarSumula()

    fireEvent.click(await screen.findByRole('button', { name: 'Corrigir Ana' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Ana' })).getByRole('button', { name: 'Desarmes de Ana: mais 1' }))
    await waitFor(() => expect(putsDa(pedidos)).toHaveLength(1))
    expect(await putsDa(pedidos)[0].json()).toEqual({ gols: 2, assistencias: 1, defesas: 0, desarmes: 1 })
    clicar('Pronto')

    const linhaDaAna = screen.getByRole('button', { name: 'Corrigir Ana' }).closest('tr')!
    await waitFor(() => expect([...linhaDaAna.querySelectorAll('td')].slice(0, 4).map((celula) => celula.textContent)).toEqual(['2', '1', '0', '1']))
    expect(within(linhaDaAna).getByRole('img', { name: 'Ainda não avaliou' })).toBeDefined()
    expect(screen.queryByRole('timer', { name: 'Tempo marcado' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Encerrar partida' })).toBeNull()
  })

  it('ranking publicado: até o admin vê só a tabela', async () => {
    congelarRelogio('2026-12-20T13:00:00-03:00')
    abrirSumula({ ...jogo, situacao: 'finalizado', avaliacao: { fase: 'publicada', terminaEm: '2026-12-21T11:00:00-03:00', publicadaEm: '2026-12-21T11:00:00-03:00' } })

    expect(await screen.findByRole('table')).toBeDefined()
    expect(screen.queryByRole('button', { name: /mais 1|Corrigir/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'Ver ranking' }).getAttribute('href')).toBe(`${rotaDoJogo}/resultados`)
  })
})

describe('o que o jogador marca e o lançamento', () => {
  const eu = perfilCompleto.id
  const JOGANDO = {
    ...jogo,
    souOrganizador: false,
    souAdministrador: false,
    jogadores: [...jogo.jogadores, jogador(eu, 'Eu')],
  }
  const comigo = { [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: [...sumula, linha(eu, 'Eu', { gols: 1 })] } }
  const depois = (fase: string) => ({
    situacao: 'finalizado',
    avaliacao: { fase, votacaoAbreEm: '2026-12-20T12:30:00-03:00', terminaEm: fase === 'lancamento' ? null : '2026-12-21T12:30:00-03:00', publicadaEm: null },
  })

  it('com o jogo rolando, o jogador marca só os próprios números', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    const pedidos = abrirSumula(JOGANDO, comigo)

    expect(await screen.findByRole('group', { name: 'Gols de Eu' })).toBeDefined()
    expect(screen.queryByRole('group', { name: 'Gols de Ana' })).toBeNull()
    fireEvent.click(botao('Gols de Eu', 'mais'))
    await waitFor(() => expect(putsDa(pedidos)).toHaveLength(1))
    expect(new URL(putsDa(pedidos)[0].url).pathname).toBe(`${rotaDoJogo}/estatisticas/${eu}`)
    expect(await putsDa(pedidos)[0].json()).toEqual({ gols: 2, assistencias: 0, defesas: 0, desarmes: 0 })
  })

  it('no lançamento, o jogador só vê a tabela e quanto falta', async () => {
    congelarRelogio('2026-12-20T11:20:00-03:00')
    abrirSumula({ ...JOGANDO, ...depois('lancamento') }, comigo)

    expect(await screen.findByText('Votação abre em até 1h10')).toBeDefined()
    expect(await screen.findByRole('table')).toBeDefined()
    expect(screen.queryByRole('button', { name: /mais 1|Corrigir|Finalizar/ })).toBeNull()
  })

  it('no lançamento, o admin segue com os contadores e finaliza com confirmação', async () => {
    congelarRelogio('2026-12-20T11:20:00-03:00')
    const pedidos = abrirSumula({ ...jogo, ...depois('lancamento') }, { [`POST ${rotaDoJogo}/estatisticas/finalizar`]: { status: 200, corpo: {} } })

    expect(await screen.findByRole('group', { name: 'Gols de Bruno' })).toBeDefined()
    expect(screen.getByText('1h10')).toBeDefined()
    expect(screen.queryByRole('timer', { name: 'Tempo marcado' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Adicionar jogador' })).toBeNull()
    clicar('Finalizar estatísticas')
    expect(pedidos.some((pedido) => pedido.method === 'POST')).toBe(false)
    clicar('Abrir a votação')

    expect(await screen.findByText('Votação aberta')).toBeDefined()
    expect(pedidos.filter((pedido) => pedido.method === 'POST').map((pedido) => new URL(pedido.url).pathname)).toEqual([`${rotaDoJogo}/estatisticas/finalizar`])
  })

  it.each([
    ['aberta', true],
    ['encerrada', false],
  ])('depois de votar, o jogador corrige só o dele enquanto a votação está aberta (%s)', async (fase, corrige) => {
    congelarRelogio('2026-12-20T13:00:00-03:00')
    const minhaAvaliacao = { fase, souParticipante: true, jaAvaliei: true, avaliacoes: 1, avaliadores: 3, podeEncerrar: false, participantes: [], minhasNotas: [], quemNaoAvaliou: [], minhasEstatisticas: null }
    abrirSumula({ ...JOGANDO, ...depois(fase) }, { ...comigo, [`GET ${rotaDoJogo}/avaliacao`]: { status: 200, corpo: minhaAvaliacao } })

    expect(await screen.findByRole('table')).toBeDefined()
    if (corrige) expect(await screen.findByRole('button', { name: 'Corrigir Eu' })).toBeDefined()
    else expect(screen.queryByRole('button', { name: 'Corrigir Eu' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Corrigir Ana' })).toBeNull()
  })
})

describe('cronômetro da partida', () => {
  beforeEach(() => congelarRelogio('2026-12-20T10:00:00-03:00'))

  const tempo = () => screen.getByRole('timer', { name: 'Tempo marcado' }).textContent

  it('inicia, pausa e zera, guardando no aparelho', async () => {
    const pedidos = abrirSumula()
    await screen.findByRole('timer', { name: 'Tempo marcado' })
    expect(tempo()).toBe('00:00')
    expect((screen.getByRole('button', { name: 'Zerar' }) as HTMLButtonElement).disabled).toBe(true)

    clicar('Iniciar')
    expect(JSON.parse(localStorage.getItem(chaveDoCronometro)!)).toEqual({ inicioEm: AS_10H, acumulado: 0 })

    vi.setSystemTime(AS_10H + 90_000)
    clicar('Pausar')
    expect(tempo()).toBe('01:30')
    expect(JSON.parse(localStorage.getItem(chaveDoCronometro)!)).toEqual({ inicioEm: null, acumulado: 90_000 })

    vi.setSystemTime(AS_10H + 600_000)
    expect(tempo()).toBe('01:30')
    expect(screen.getByRole('button', { name: 'Continuar' })).toBeDefined()
    clicar('Zerar')
    expect(tempo()).toBe('00:00')
    expect(localStorage.getItem(chaveDoCronometro)).toBeNull()
    expect(pedidos.some((pedido) => pedido.url.includes('cronometro'))).toBe(false)
  })

  it('continua certo depois de recarregar a página', async () => {
    localStorage.setItem(chaveDoCronometro, JSON.stringify({ inicioEm: AS_10H - 65_000, acumulado: 30_000 }))
    abrirSumula()

    expect((await screen.findByRole('timer', { name: 'Tempo marcado' })).textContent).toBe('01:35')
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeDefined()
  })

  it('conta pelo instante de início e pelo acumulado; salvo estragado volta a zero', () => {
    const correndo = iniciar(PARADO, 1_000)
    expect(tempoDe(correndo, 11_000)).toBe(10_000)
    expect(iniciar(correndo, 5_000)).toBe(correndo)
    const pausado = pausar(correndo, 11_000)
    expect(pausado).toEqual({ inicioEm: null, acumulado: 10_000 })
    expect(tempoDe(iniciar(pausado, 20_000), 25_000)).toBe(15_000)

    salvarCronometro('x', pausado)
    expect(lerCronometro('x')).toEqual(pausado)
    localStorage.setItem('futmoleque.cronometro.x', '{"acumulado":"muito"}')
    expect(lerCronometro('x')).toEqual(PARADO)
  })
})

describe('encerrar partida', () => {
  const encerrado = {
    ...jogo,
    situacao: 'finalizado',
    fim: '2026-12-20T10:00:00-03:00',
    encerradoEm: '2026-12-20T10:00:00-03:00',
    avaliacao: { fase: 'lancamento', votacaoAbreEm: '2026-12-20T11:30:00-03:00', terminaEm: null, publicadaEm: null },
  }

  it('com confirmação chama a rota; o jogo fica encerrado e começa o lançamento', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    const pedidos = abrirSumula(jogo, { [`POST ${rotaDoJogo}/encerrar`]: { status: 200, corpo: encerrado } })

    fireEvent.click(await screen.findByRole('button', { name: 'Encerrar partida' }))
    expect(screen.getByRole('dialog', { name: 'Encerrar partida' })).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST')).toBe(false)
    clicar('Encerrar agora')

    expect(await screen.findByText('Partida encerrada')).toBeDefined()
    expect(await screen.findByRole('button', { name: 'Finalizar estatísticas' })).toBeDefined()
    expect(screen.getByText('1h30')).toBeDefined()
    expect(new URL(pedidos.find((pedido) => pedido.method === 'POST')!.url).pathname).toBe(`${rotaDoJogo}/encerrar`)
    expect(screen.queryByRole('button', { name: 'Encerrar partida' })).toBeNull()
  })

  it('fechar a folha desiste sem chamar a API; 409 avisa no lugar', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    const pedidos = abrirSumula(jogo, { [`POST ${rotaDoJogo}/encerrar`]: { status: 409 } })

    fireEvent.click(await screen.findByRole('button', { name: 'Encerrar partida' }))
    clicar('Fechar: Encerrar partida')
    expect(pedidos.some((pedido) => pedido.method === 'POST')).toBe(false)

    clicar('Encerrar partida')
    clicar('Encerrar agora')
    expect((await screen.findByRole('alert')).textContent).toMatch(/não está em andamento/)
  })

  it.each([
    ['antes do início', '2026-12-20T08:00:00-03:00', 'info'],
    ['antes do início', '2026-12-20T08:00:00-03:00', 'estatisticas'],
    ['depois do fim', '2026-12-20T11:30:00-03:00', 'info'],
  ])('só aparece em andamento (%s, aba %s)', async (_momento, hora, aba) => {
    congelarRelogio(hora)
    abrirSumula(jogo, {}, aba)

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Encerrar partida' })).toBeNull()
  })

  it('na súmula, só para os admins', async () => {
    congelarRelogio('2026-12-20T10:00:00-03:00')
    abrirSumula({ ...jogo, souOrganizador: false, souAdministrador: false }, {}, 'info')

    expect(await screen.findByRole('timer', { name: 'Tempo de jogo' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Encerrar partida' })).toBeNull()
  })
})

describe('contas da súmula', () => {
  it('linhas (confirmados, lançados e toques pendentes por cima) e totais', () => {
    const linhas = linhasDaSumula([{ id: 'u1', nome: 'Ana', nomeCompleto: 'Ana Silva', fotoAtualizadaEm: null, posicao: 'MEI', semConta: false, time: null }], [linha('u2', 'Bruno', { gols: 1 })], { u1: { gols: 4, assistencias: 0, defesas: 0, desarmes: 1 } })
    expect(linhas.map((atual) => [atual.nome, atual.gols, atual.desarmes])).toEqual([
      ['Ana', 4, 1],
      ['Bruno', 1, 0],
    ])
    expect(totaisDaSumula(linhas)).toEqual({ gols: 5, assistencias: 0, defesas: 0, desarmes: 1 })
  })
})
