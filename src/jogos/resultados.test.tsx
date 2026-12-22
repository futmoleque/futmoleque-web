import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, jogoCompleto, logar, mensalResumo, perfilCompleto } from '../testes/jogos.ts'

const rotaDoJogo = `/jogos/${jogoCompleto.id}`
const rotaDoMensal = `/mensais/${mensalResumo.id}`
const EU = perfilCompleto.id
const PUBLICADA = '2026-12-20T12:00:00-03:00'

const jogo = { ...jogoCompleto, situacao: 'finalizado', avaliacao: { fase: 'publicada', terminaEm: PUBLICADA, publicadaEm: PUBLICADA } }

const quem = (usuarioId: string, nome: string, valor: number, mudancas: object = {}) => ({
  usuarioId,
  nome,
  nomeCompleto: `${nome} Silva`,
  posicaoEmCampo: 'MEI',
  fotoAtualizadaEm: null,
  semConta: false,
  cartaBase: 'prata' as string | null,
  valor,
  ...mudancas,
})
/** Lista já na ordem: o lugar é a posição nela. */
const lista = (...linhas: ReturnType<typeof quem>[]) => linhas.map((linha, indice) => ({ ...linha, posicao: indice + 1 }))

// Tião não tem conta: recebe nota e destaque como os outros.
const rankings = {
  nota: lista(quem(EU, 'Ana', 9), quem('u5', 'Tião', 7.5, { semConta: true, cartaBase: null }), quem('u4', 'Dani', 6), quem('u3', 'Caio', 4)),
  gols: lista(quem('u4', 'Dani', 3), quem(EU, 'Ana', 1)),
  assistencias: [],
  defesas: lista(quem('u3', 'Caio', 8)),
  desarmes: lista(quem('u5', 'Tião', 6, { semConta: true, cartaBase: null }), quem(EU, 'Ana', 3), quem('u4', 'Dani', 1), quem('u3', 'Caio', 0)),
}
const resultado = {
  publicadaEm: PUBLICADA,
  rankings,
  destaques: {
    melhorDaPartida: quem(EU, 'Ana', 9),
    artilheiro: quem('u4', 'Dani', 3),
    garcom: null,
    paredao: null,
    xerife: quem('u5', 'Tião', 6, { semConta: true, cartaBase: null }),
    bolaBucha: quem('u3', 'Caio', 4),
  },
  meuResultado: { nota: 9, estatisticas: { gols: 1, assistencias: 2, defesas: 0, desarmes: 3 } },
  avaliacoes: 2,
  avaliadores: 3,
  participantes: 4,
  naoForam: 1,
  quemNaoAvaliou: ['Caio'],
}
const semDestaques = { melhorDaPartida: null, artilheiro: null, garcom: null, paredao: null, xerife: null, bolaBucha: null }

function abrirResultados(tela = '', resposta: { status: number; corpo?: unknown } = { status: 200, corpo: resultado }) {
  logar()
  simularApi({
    'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
    [`GET ${rotaDoJogo}`]: { status: 200, corpo: jogo },
    [`GET ${rotaDoJogo}/resultado`]: resposta,
  })
  abrir(`${rotaDoJogo}/resultados${tela}`)
}

const tituloDaTela = (name: string) => screen.findByRole('heading', { name, level: 1 })
const linhasDe = (nome: string) => within(screen.getByRole('list', { name: nome })).getAllByRole('listitem')
const nomesDe = (nome: string) => linhasDe(nome).map((linha) => linha.querySelector('.nome-do-jogador > strong')!.textContent)
const valoresDe = (nome: string) => linhasDe(nome).map((linha) => linha.querySelector('.colocado__valor')!.textContent)

const cartasDo = (lista: string) => linhasDe(lista).map((item) => item.querySelector('figure')!.getAttribute('aria-label'))

beforeEach(() => congelarRelogio('2026-12-20T13:00:00-03:00'))

describe('abertura dos resultados', () => {
  it('guarda o segredo do pódio, mostra a maior nota e os números', async () => {
    abrirResultados()

    expect(await tituloDaTela('Resultados')).toBeDefined()
    const podio = screen.getByRole('list', { name: 'Pódio' })
    expect(within(podio).getAllByText(/lugar/).map((nome) => nome.textContent)).toEqual(['1º lugar', '2º lugar', '3º lugar'])
    expect(within(podio).queryByText(/Ana|Tião|Dani/)).toBeNull()
    expect(screen.queryByText('Tião')).toBeNull()
    expect(screen.getByText('9,0')).toBeDefined()
    const numeros = screen.getByRole('region', { name: 'Pelada de Domingo' })
    expect([...numeros.querySelectorAll('dd')].map((valor) => valor.textContent)).toEqual(['2', '4', '1'])
  })

  it('conta só quem tem conta em "avaliaram" e lista quem não avaliou', async () => {
    abrirResultados()

    const faltaram = await screen.findByRole('region', { name: 'Quem não avaliou' })
    expect(within(faltaram).getByText('2 de 3 avaliaram.')).toBeDefined()
    expect(within(faltaram).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Caio'])
  })

  it('com todas as avaliações, diz que todos avaliaram', async () => {
    abrirResultados('', { status: 200, corpo: { ...resultado, avaliacoes: 3, quemNaoAvaliou: [] } })

    expect(await screen.findByText('Todos avaliaram.')).toBeDefined()
  })

  it('segue para os destaques, o resultado completo e, no X, o jogo', async () => {
    abrirResultados()

    fireEvent.click(await screen.findByRole('link', { name: 'Ver resultados' }))
    expect(await tituloDaTela('Destaques')).toBeDefined()
    fireEvent.click(screen.getByRole('link', { name: 'Resultado completo' }))
    expect(await tituloDaTela('Pelada de Domingo')).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Nota' })).toBeDefined()

    clicar('Fechar')
    expect(await screen.findByRole('tab', { name: 'Info' })).toBeDefined()
  })

  it('sem destaques, vai direto ao resultado completo', async () => {
    abrirResultados('', { status: 200, corpo: { ...resultado, destaques: semDestaques } })

    expect((await screen.findByRole('link', { name: 'Resultado completo' })).getAttribute('href')).toBe(`${rotaDoJogo}/resultados/ranking`)
    expect(screen.queryByRole('link', { name: 'Ver resultados' })).toBeNull()
  })

  it('os links antigos ?aba=avaliacao e ?aba=resultados abrem os resultados', async () => {
    logar()
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
      [`GET ${rotaDoJogo}`]: { status: 200, corpo: jogo },
      [`GET ${rotaDoJogo}/resultado`]: { status: 200, corpo: resultado },
    })
    abrir(`${rotaDoJogo}?aba=avaliacao`)

    expect(await tituloDaTela('Resultados')).toBeDefined()
  })
})

describe('destaques da partida', () => {
  /** Título e número do destaque à mostra. */
  const aMostra = () => {
    const titulo = screen.getByRole('heading', { level: 2 })
    return [titulo.textContent, titulo.parentElement!.querySelector('strong')!.textContent]
  }

  it('passa um por vez, na ordem, sem os nulos', async () => {
    abrirResultados('/destaques')

    expect(await tituloDaTela('Destaques')).toBeDefined()
    expect(aMostra()).toEqual(['Xerife', '6'])
    clicar('Próximo')
    expect(aMostra()).toEqual(['Artilheiro', '3'])
    clicar('Próximo')
    expect(aMostra()).toEqual(['Melhor da partida', '9,0'])
    clicar('Próximo')
    expect(aMostra()).toEqual(['Bola Bucha', '4,0'])
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próximo' }).disabled).toBe(true)
  })

  it('os destaques vão de inform, no metal da carta base, com o que deu o prêmio e os números deles', async () => {
    abrirResultados('/destaques')
    await tituloDaTela('Destaques')
    clicar('Próximo')

    const artilheiro = screen.getByRole('figure', { name: 'Inform prata: Dani' })
    expect(artilheiro.querySelector('.cartinha__geral')!.textContent).toBe('3')
    expect(artilheiro.querySelector('.cartinha__rodape')!.textContent).toBe('Artilheiro')
    clicar('Próximo')

    const carta = screen.getByRole('figure', { name: 'Inform prata: Ana' })
    expect(carta.querySelector('.cartinha__geral')!.textContent).toBe('9,0')
    expect([...carta.querySelectorAll('dl > div')].map((numero) => numero.textContent)).toEqual(['GOL1', 'AST0', 'DEF0', 'DES3'])
  })

  it('melhor da partida sem conta leva a inform bronze', async () => {
    abrirResultados('/destaques', { status: 200, corpo: { ...resultado, destaques: { ...semDestaques, melhorDaPartida: quem('u5', 'Tião', 7.5, { semConta: true, cartaBase: null }) } } })

    expect(await screen.findByRole('figure', { name: 'Inform bronze: Tião' })).toBeDefined()
  })

  it('o pior da partida vai de Bola Bucha', async () => {
    abrirResultados('/destaques', { status: 200, corpo: { ...resultado, destaques: { ...semDestaques, bolaBucha: quem('u3', 'Caio', 4) } } })

    expect(await screen.findByRole('figure', { name: 'Bola Bucha · O pior da partida: Caio' })).toBeDefined()
  })

  it('quem não tem conta também leva a inform, com a silhueta', async () => {
    abrirResultados('/destaques')

    const carta = await screen.findByRole('group', { name: 'Xerife: Tião, 6 desarmes' })
    expect(within(carta).getByRole('figure', { name: 'Inform bronze: Tião' })).toBeDefined()
  })

  it('compartilha os destaques em texto, com o link', async () => {
    const copiar = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { clipboard: { writeText: copiar }, share: undefined }))
    abrirResultados('/destaques')

    fireEvent.click(await screen.findByRole('button', { name: 'Compartilhar destaques' }))

    expect(await screen.findByText('Destaques copiados')).toBeDefined()
    expect(copiar.mock.calls[0][0]).toBe(
      ['Destaques de Pelada de Domingo', '', 'Xerife: Tião (6 desarmes)', 'Artilheiro: Dani (3 gols)', 'Melhor da partida: Ana (nota 9,0)', 'Bola Bucha: Caio (nota 4,0)', '', `${location.origin}${rotaDoJogo}/resultados`].join('\n'),
    )
  })

  it('sem nenhum, avisa', async () => {
    abrirResultados('/destaques', { status: 200, corpo: { ...resultado, destaques: semDestaques } })

    expect(await screen.findByText('Esta partida não teve destaques.')).toBeDefined()
  })
})

describe('resultado completo', () => {
  it('por nota: pódio, lista e a minha linha em evidência', async () => {
    abrirResultados('/ranking')

    expect(await tituloDaTela('Pelada de Domingo')).toBeDefined()
    expect(linhasDe('Pódio').map((lugar) => lugar.querySelector('figcaption')!.textContent)).toEqual(['Ana', 'Tião', 'Dani'])
    expect(nomesDe('Ranking por nota')).toEqual(['Ana', 'Tião', 'Dani', 'Caio'])
    expect(valoresDe('Ranking por nota')).toEqual(['9,0', '7,5', '6,0', '4,0'])
    expect(linhasDe('Ranking por nota').map((linha) => linha.getAttribute('aria-current'))).toEqual(['true', null, null, null])
  })

  it('o pódio é sempre de informs, no metal da carta base e com o valor da lista; a Bola Bucha, só no ranking de notas', async () => {
    abrirResultados('/ranking')

    expect(await screen.findByRole('figure', { name: 'Inform prata: Ana' })).toBeDefined()
    expect(within(screen.getByRole('region', { name: 'Bola Bucha' })).getByText('Caio')).toBeDefined()
    expect(cartasDo('Pódio')).toEqual(['Inform prata: Ana', 'Inform bronze: Tião', 'Inform prata: Dani'])
    fireEvent.click(screen.getByRole('tab', { name: 'Desarmes' }))
    expect(cartasDo('Pódio')).toEqual(['Inform bronze: Tião', 'Inform prata: Ana', 'Inform prata: Dani'])
    expect(linhasDe('Pódio').map((lugar) => lugar.querySelector('.cartinha__geral')!.textContent)).toEqual(['6', '3', '1'])
    for (const aba of ['Gols', 'Assistências', 'Defesas', 'Desarmes']) {
      fireEvent.click(screen.getByRole('tab', { name: aba }))
      expect(screen.queryByRole('figure', { name: /Bola Bucha/ })).toBeNull()
      expect(screen.queryByRole('region', { name: 'Bola Bucha' })).toBeNull()
    }
  })

  it('sem Bola Bucha na partida, a seção não aparece', async () => {
    abrirResultados('/ranking', { status: 200, corpo: { ...resultado, destaques: semDestaques } })

    await tituloDaTela('Pelada de Domingo')
    expect(screen.queryByText('Bola Bucha')).toBeNull()
  })

  it('a aba Desarmes tem o pódio e a lista dela', async () => {
    abrirResultados('/ranking')

    fireEvent.click(await screen.findByRole('tab', { name: 'Desarmes' }))

    expect(screen.getAllByRole('tab').map((aba) => aba.textContent)).toEqual(['Nota', 'Gols', 'Assistências', 'Defesas', 'Desarmes'])
    expect(linhasDe('Pódio').map((lugar) => lugar.querySelector('figcaption')!.textContent)).toEqual(['Tião', 'Ana', 'Dani'])
    expect(nomesDe('Ranking por desarmes')).toEqual(['Tião', 'Ana', 'Dani', 'Caio'])
    expect(valoresDe('Ranking por desarmes')).toEqual(['6', '3', '1', '0'])
  })

  it('com menos de três, os lugares que faltam ficam apagados; lista vazia avisa', async () => {
    abrirResultados('/ranking')

    fireEvent.click(await screen.findByRole('tab', { name: 'Gols' }))
    expect(linhasDe('Pódio')).toHaveLength(2)
    fireEvent.click(screen.getByRole('tab', { name: 'Assistências' }))
    expect(screen.getByText('Sem assistências para mostrar.')).toBeDefined()
  })

  it('meu resultado, com os desarmes', async () => {
    abrirResultados('/ranking')

    const meu = await screen.findByRole('region', { name: 'Meu resultado' })
    expect([...meu.querySelectorAll('div')].map((item) => item.textContent)).toEqual(['Nota9,0', 'Gols1', 'Assist.2', 'Def.0', 'Des.3'])
  })

  it('quem não jogou não tem resultado', async () => {
    abrirResultados('/ranking', { status: 200, corpo: { ...resultado, meuResultado: null } })

    expect(await screen.findByText('Você não jogou esta partida.')).toBeDefined()
  })
})

describe('resultado que não abre', () => {
  it.each(['', '/destaques', '/ranking'])('ainda não publicado (409) em resultados%s: avisa e leva ao jogo', async (tela) => {
    abrirResultados(tela, { status: 409 })

    expect(await screen.findByText('O ranking ainda não saiu')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Ver o jogo' }).getAttribute('href')).toBe(rotaDoJogo)
  })

  it('erro da API: deixa tentar de novo', async () => {
    abrirResultados('', { status: 500 })

    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeDefined()
  })

  it('jogo que não existe (404)', async () => {
    logar()
    simularApi({ 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } })
    abrir(`${rotaDoJogo}/resultados`)

    expect(await screen.findByText('Jogo não encontrado')).toBeDefined()
  })
})

describe('ranking do mensal', () => {
  const vazio = { nota: [], gols: [], assistencias: [], defesas: [], desarmes: [] }

  function abrirRanking(resposta: { status: number; corpo?: unknown }, periodo = '') {
    localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: new Date(Date.now() + 86_400_000).toISOString() }))
    const pedidos = simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
      [`GET ${rotaDoMensal}`]: { status: 200, corpo: { ...mensalResumo, souAdministrador: false } },
      [`GET ${rotaDoMensal}/ranking`]: resposta,
    })
    abrir(`${rotaDoMensal}/ranking${periodo}`)
    return () => pedidos.filter(({ url }) => url.includes('/ranking')).map(({ url }) => new URL(url).search)
  }

  it('mostra as partidas do ano, o pódio e as listas, com desarmes', async () => {
    const anos = abrirRanking({ status: 200, corpo: { ano: 2026, partidas: 12, rankings } })

    expect(await screen.findByText('12 partidas')).toBeDefined()
    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo' })).toBeDefined()
    expect(nomesDe('Ranking por nota')).toEqual(['Ana', 'Tião', 'Dani', 'Caio'])
    fireEvent.click(screen.getByRole('tab', { name: 'Desarmes' }))
    expect(valoresDe('Ranking por desarmes')).toEqual(['6', '3', '1', '0'])
    expect(anos()).toEqual(['?ano=2026'])
  })

  it('até o último segundo do ano, a lista fica aberta e o top 12 ainda não sai', async () => {
    congelarRelogio('2026-12-31T23:59:59-03:00')
    abrirRanking({ status: 200, corpo: { ano: 2026, partidas: 12, rankings } })

    expect(await screen.findByText('O top 12 do ano sai em 1º de janeiro de 2027.')).toBeDefined()
    expect(nomesDe('Ranking por nota')[0]).toBe('Ana')
    expect(screen.queryByRole('list', { name: 'Top 12 do ano' })).toBeNull()
    expect(cartasDo('Pódio')[0]).toBe('Inform prata: Ana')
  })

  it('ano encerrado: o top 12 em nota leva a carta de melhores do ano; sem carta de pior e só na aba Nota', async () => {
    congelarRelogio('2027-01-01T00:00:00-03:00')
    abrirRanking({ status: 200, corpo: { ano: 2026, partidas: 12, rankings } }, '?ano=2026')

    await screen.findByRole('list', { name: 'Top 12 do ano' })
    expect(cartasDo('Top 12 do ano')).toEqual(['Ana', 'Tião', 'Dani', 'Caio'].map((nome) => `Inform MVP · Melhores do ano: ${nome}`))
    expect(screen.queryByText(/sai em 1º de janeiro/)).toBeNull()
    expect(screen.queryByText('Bola Bucha')).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: 'Gols' }))
    expect(screen.queryByRole('list', { name: 'Top 12 do ano' })).toBeNull()
  })

  it('troca de ano, de 2026 ao atual', async () => {
    congelarRelogio('2027-03-01T12:00:00-03:00')
    const anos = abrirRanking({ status: 200, corpo: { ano: 2027, partidas: 1, rankings } })

    expect(await screen.findByText('1 partida')).toBeDefined()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próximo ano' }).disabled).toBe(true)
    clicar('Ano anterior')

    await waitFor(() => expect(anos()).toEqual(['?ano=2027', '?ano=2026']))
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Ano anterior' }).disabled).toBe(true)
  })

  it('sem partidas publicadas, explica', async () => {
    abrirRanking({ status: 200, corpo: { ano: 2026, partidas: 0, rankings: vazio } })

    expect(await screen.findByText(/Nenhuma partida com ranking publicado em 2026/)).toBeDefined()
    expect(screen.queryByRole('tab')).toBeNull()
  })

  it('mensal que não existe (404)', async () => {
    abrirRanking({ status: 404 })
    expect(await screen.findByText('Mensal não encontrado')).toBeDefined()
  })

  it('erro da API: deixa tentar de novo', async () => {
    abrirRanking({ status: 500 })
    expect(await screen.findByRole('button', { name: 'Tentar de novo' })).toBeDefined()
  })

  it('mês em andamento: não pergunta à API, guarda o segredo e diz quando abre', async () => {
    const pedidos = abrirRanking({ status: 409 })
    fireEvent.click(await screen.findByRole('link', { name: 'Mês' }))

    expect(await screen.findByRole('heading', { name: 'O mês ainda está em jogo' })).toBeDefined()
    expect(screen.getByText('O ranking e o top 12 abrem em 1º de janeiro de 2027, quando o mês terminar.')).toBeDefined()
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Próximo mês' }).disabled).toBe(true)
    expect(screen.queryByRole('list', { name: 'Pódio' })).toBeNull()
    expect(pedidos().filter((busca) => busca.includes('mes'))).toEqual([])
  })

  it('mês que terminou: abre o ranking, com a carta de melhores do mês para os 12 primeiros em nota', async () => {
    congelarRelogio('2027-01-01T00:00:00-03:00')
    const pedidos = abrirRanking({ status: 200, corpo: { ano: 2026, mes: 12, partidas: 4, rankings: { ...rankings, nota: lista(...Array.from({ length: 14 }, (_, indice) => quem(`j${indice}`, `Jogador ${indice + 1}`, 9))) } } }, '?mes=2026-12')

    await screen.findByRole('list', { name: 'Top 12 do mês' })
    expect(cartasDo('Top 12 do mês')).toEqual(Array.from({ length: 12 }, (_, indice) => `Melhores do mês: Jogador ${indice + 1}`))
    expect(nomesDe('Ranking por nota')).toHaveLength(14)
    expect(screen.getByText('Dezembro de 2026')).toBeDefined()
    expect(screen.queryByText('Bola Bucha')).toBeNull()
    expect(pedidos()).toEqual(['?ano=2026&mes=12'])
    clicar('Próximo mês')
    expect(await screen.findByRole('heading', { name: 'O mês ainda está em jogo' })).toBeDefined()
  })

  it('se a API disser que o mês não terminou (409), vale o que ela diz', async () => {
    congelarRelogio('2027-01-01T00:00:00-03:00')
    abrirRanking({ status: 409 }, '?mes=2026-12')

    expect(await screen.findByRole('heading', { name: 'O mês ainda está em jogo' })).toBeDefined()
  })
})
