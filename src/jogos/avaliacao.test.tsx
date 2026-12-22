import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, jogador, jogoCompleto, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { formatarNota } from './avaliacao.ts'

const rotaDoJogo = `/jogos/${jogoDoMensal.id}`
const ABRIU = '2026-12-20T11:00:00-03:00'
const TERMINA = '2026-12-21T11:00:00-03:00'

const jogo = {
  ...jogoCompleto,
  situacao: 'finalizado',
  avaliacao: { fase: 'aberta', votacaoAbreEm: ABRIU, terminaEm: TERMINA, publicadaEm: null },
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
  organizador: { id: 'u2', nome: 'Bruno', avaliacoes: 0 },
  jogadores: [jogador('u1', 'Ana'), jogador('u2', 'Bruno', { posicao: 'GOL', origem: 'organizador', administrador: true }), jogador('u3', 'Caio', { posicao: 'ATA', origem: 'convidado' })],
}
const jogoDoAdmin = { ...jogo, souAdministrador: true }

const avaliacao = {
  fase: 'aberta',
  terminaEm: TERMINA,
  publicadaEm: null,
  souParticipante: true,
  jaAvaliei: false,
  minhasEstatisticas: { gols: 1, assistencias: 0, defesas: 0, desarmes: 2 },
  minhasNotas: [{ usuarioId: 'u2', estrelas: 4 }],
  participantes: [
    { usuarioId: 'u1', nome: 'Ana', posicao: 'MEI', avaliou: false, souEu: true },
    { usuarioId: 'u2', nome: 'Bruno', posicao: 'GOL', avaliou: true, souEu: false },
    { usuarioId: 'u3', nome: 'Caio', posicao: 'ATA', avaliou: false, souEu: false },
  ],
  avaliacoes: 1,
  avaliadores: 3,
  podeEncerrar: false,
  quemNaoAvaliou: ['Ana', 'Caio'],
}

/** O mínimo do resultado para a tela que abre depois de publicar (o resto está em resultados.test.tsx). */
const resultado = {
  publicadaEm: TERMINA,
  rankings: { nota: [], gols: [], assistencias: [], defesas: [], desarmes: [] },
  destaques: { melhorDaPartida: null, artilheiro: null, garcom: null, paredao: null, xerife: null, bolaBucha: null },
  meuResultado: null,
  avaliacoes: 3,
  avaliadores: 4,
  participantes: 4,
  naoForam: 1,
  quemNaoAvaliou: ['Caio'],
}

function abrirJogo(corpoDoJogo: object, extras = {}, aba = 'avaliacao') {
  logar()
  const pedidos = simularApi({
    'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
    [`GET ${rotaDoJogo}`]: { status: 200, corpo: corpoDoJogo },
    [`GET ${rotaDoJogo}/avaliacao`]: { status: 200, corpo: avaliacao },
    ...extras,
  })
  abrir(`${rotaDoJogo}${aba ? `?aba=${aba}` : ''}`)
  return pedidos
}

const postsPara = (pedidos: Request[], fim: string) => pedidos.filter((pedido) => pedido.method === 'POST' && pedido.url.endsWith(fim))

describe('avaliação: ações dos admins', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  const encerrada = { ...jogoDoAdmin, avaliacao: { ...jogo.avaliacao, fase: 'encerrada' } }
  const numeros = { [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: [] } }
  const abrirFolha = async (nome: RegExp) => fireEvent.click(await screen.findByRole('button', { name: nome }))

  const jaVotei = { ...avaliacao, jaAvaliei: true, avaliacoes: 2 }
  const todosVotaram = { ...jaVotei, avaliacoes: 3, podeEncerrar: true, quemNaoAvaliou: [] }
  const comVotos = (corpo: object) => ({ ...numeros, [`GET ${rotaDoJogo}/avaliacao`]: { status: 200, corpo } })

  it('enquanto falta alguém votar, o admin vê quantos votaram e não tem o botão de finalizar', async () => {
    abrirJogo(jogoDoAdmin, comVotos(jaVotei), 'estatisticas')

    expect(await screen.findByText('2 de 3 votaram · fecha em 23h30')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Finalizar votação' })).toBeNull()
  })

  it('todos votaram: o jogador que não é admin não finaliza', async () => {
    abrirJogo(jogo, comVotos({ ...todosVotaram, podeEncerrar: false }), 'estatisticas')

    expect(await screen.findByText('Votação fecha em 23h30')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Finalizar votação' })).toBeNull()
  })

  it('todos votaram: finalizar votação explica na folha antes de chamar a API', async () => {
    const pedidos = abrirJogo(jogoDoAdmin, { ...comVotos(todosVotaram), [`POST ${rotaDoJogo}/avaliacao/encerrar`]: { status: 200, corpo: { ...todosVotaram, fase: 'encerrada', podeEncerrar: false } } }, 'estatisticas')

    await abrirFolha(/^Finalizar votação$/)
    expect(within(screen.getByRole('dialog', { name: 'Finalizar votação' })).getByText(/Todos já votaram/)).toBeDefined()
    expect(postsPara(pedidos, '/avaliacao/encerrar')).toHaveLength(0)
    clicar('Finalizar agora')

    await waitFor(() => expect(postsPara(pedidos, '/avaliacao/encerrar')).toHaveLength(1))
    expect(await screen.findByText('Agora é só aprovar e publicar o ranking.')).toBeDefined()
  })

  it('aprovar e publicar: fechar a folha desiste; 409 avisa nela', async () => {
    const pedidos = abrirJogo(encerrada, { ...numeros, [`POST ${rotaDoJogo}/ranking/publicar`]: { status: 409 } }, 'estatisticas')

    await abrirFolha(/Aprovar e publicar ranking/)
    clicar('Fechar: Aprovar estatísticas')
    expect(postsPara(pedidos, '/ranking/publicar')).toHaveLength(0)

    await abrirFolha(/Aprovar e publicar ranking/)
    clicar('Publicar ranking')

    expect((await screen.findByRole('alert')).textContent).toBe('A votação ainda não fechou ou o ranking já saiu.')
    expect(postsPara(pedidos, '/ranking/publicar')).toHaveLength(1)
  })

  it('publicar chama a rota, avisa e abre os resultados', async () => {
    const publicado = { ...jogoDoAdmin, avaliacao: { fase: 'publicada', votacaoAbreEm: ABRIU, terminaEm: TERMINA, publicadaEm: '2026-12-20T11:30:00-03:00' } }
    const pedidos = abrirJogo(encerrada, { ...numeros, [`POST ${rotaDoJogo}/ranking/publicar`]: { status: 200, corpo: resultado } }, 'estatisticas')
    await abrirFolha(/Aprovar e publicar ranking/)

    // Depois de publicar, a API devolve o jogo publicado e o resultado.
    simularDepoisDePublicar(publicado)
    clicar('Publicar ranking')

    expect(await screen.findByRole('heading', { name: 'Resultados', level: 1 })).toBeDefined()
    expect(await screen.findByText('Ranking publicado')).toBeDefined()
    expect(postsPara(pedidos, '/ranking/publicar')).toHaveLength(1)
  })

  it('avaliação encerrada: quem não é admin espera a publicação', async () => {
    abrirJogo({ ...encerrada, souAdministrador: false }, numeros, 'estatisticas')

    expect(await screen.findByText('Ranking aguardando publicação')).toBeDefined()
    expect(screen.queryByRole('button', { name: /publicar/i })).toBeNull()
  })
})

/** Troca as respostas do jogo e do resultado (como a API depois da publicação), mantendo o registro dos pedidos. */
function simularDepoisDePublicar(publicado: object) {
  const anterior = globalThis.fetch
  globalThis.fetch = (async (pedido: Request) => {
    const resposta = await anterior(pedido.clone())
    const caminho = new URL(pedido.url).pathname
    const json = (corpo: object) => new Response(JSON.stringify(corpo), { status: 200, headers: { 'Content-Type': 'application/json' } })
    if (pedido.method === 'GET' && caminho === rotaDoJogo) return json(publicado)
    if (pedido.method === 'GET' && caminho === `${rotaDoJogo}/resultado`) return json(resultado)
    return resposta
  }) as typeof fetch
}

describe('avaliação no cartão do início e em Próximas peladas', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  const comAvaliacao = (fase: string, jaAvaliei: boolean) => ({
    ...jogoDoMensal,
    situacao: 'finalizado',
    avaliacao: { fase, votacaoAbreEm: ABRIU, terminaEm: TERMINA, publicadaEm: fase === 'publicada' ? TERMINA : null },
    jaAvaliei,
    souParticipante: true,
  })

  function abrirEm(rota: string, jogoResumo: object) {
    logar()
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
      'GET /mensais': { status: 200, corpo: [] },
      'GET /jogos/proximos': { status: 200, corpo: [jogoResumo] },
    })
    abrir(rota)
  }

  it.each([
    ['aberta', false, 'para avaliar os jogadores', 'Avaliar jogadores', '/avaliar'],
    ['publicada', true, 'veja quem foi o melhor em campo', 'Ver resultados', '/resultados'],
  ])('início, avaliação %s (já avaliei: %s): o botão leva à ação', async (fase, jaAvaliei, frase, botao, fim) => {
    abrirEm('/', comAvaliacao(fase, jaAvaliei))

    expect(await screen.findByText(frase)).toBeDefined()
    expect(screen.getByRole('link', { name: botao }).getAttribute('href')).toBe(`${rotaDoJogo}${fim}`)
  })

  it('início, já avaliei: só o estado, sem botão', async () => {
    abrirEm('/', comAvaliacao('aberta', true))

    expect(await screen.findByText('Aguardando os votos...')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Avaliar jogadores' })).toBeNull()
  })

  it('início, avaliação encerrada: só o admin publica', async () => {
    abrirEm('/', { ...comAvaliacao('encerrada', true), souAdministrador: true })

    expect((await screen.findByRole('link', { name: 'Publicar ranking' })).getAttribute('href')).toBe(`${rotaDoJogo}?aba=estatisticas`)
  })

  it.each([
    [true, 'Lançar estatísticas', 'Feche as estatísticas'],
    [false, null, 'Aguardando a votação'],
  ])('no lançamento, o cartão e a lista dizem o passo da vez (admin: %s)', async (souAdministrador, botao, selo) => {
    const emLancamento = { ...comAvaliacao('lancamento', false), souAdministrador }
    emLancamento.avaliacao = { ...emLancamento.avaliacao, votacaoAbreEm: '2026-12-20T12:30:00-03:00', terminaEm: null as unknown as string }
    abrirEm('/', emLancamento)

    expect(await screen.findByText('para a votação abrir')).toBeDefined()
    expect(screen.getByText('1h00')).toBeDefined()
    if (botao) expect(screen.getByRole('link', { name: botao }).getAttribute('href')).toBe(`${rotaDoJogo}?aba=estatisticas`)
    else expect(screen.getByText('Aguardando a votação...')).toBeDefined()

    abrirEm('/jogos', emLancamento)
    expect(await screen.findByText(selo)).toBeDefined()
  })

  it('Próximas peladas: até quando avaliar e o botão', async () => {
    abrirEm('/jogos', comAvaliacao('aberta', false))

    expect(await screen.findByText('Avalie até 11:00 · 21/12')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Avaliar jogadores' }).getAttribute('href')).toBe(`${rotaDoJogo}/avaliar`)
  })
})

describe('formatarNota', () => {
  it('uma casa e vírgula', () => {
    expect(formatarNota(9)).toBe('9,0')
    expect(formatarNota('7.5')).toBe('7,5')
  })
})
