import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { formatarNota } from './avaliacao.ts'

const rotaDoJogo = `/jogos/${jogoDoMensal.id}`
const TERMINA = '2026-12-21T11:00:00-03:00'

const jogo = {
  id: jogoDoMensal.id,
  mensalId: jogoDoMensal.mensalId,
  nomeDoMensal: 'Pelada de Domingo',
  tipo: 'mensal',
  dados: dadosDoJogo,
  inicio: '2026-12-20T09:00:00-03:00',
  fim: '2026-12-20T11:00:00-03:00',
  situacao: 'finalizado',
  souOrganizador: false,
  souAdministrador: false,
  encerradoEm: null,
  avaliacao: { fase: 'aberta', terminaEm: TERMINA, publicadaEm: null },
  codigoConvite: null,
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
  jogadores: [
    { id: 'u1', nome: 'Ana', posicao: 'MEI', origem: 'mensalista', resposta: 'vou', posicaoNaEspera: null, administrador: false },
    { id: 'u2', nome: 'Bruno', posicao: 'GOL', origem: 'organizador', resposta: 'vou', posicaoNaEspera: null, administrador: true },
    { id: 'u3', nome: 'Caio', posicao: 'ATA', origem: 'convidado', resposta: 'vou', posicaoNaEspera: null, administrador: false },
  ],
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
  quemNaoAvaliou: ['Ana', 'Caio'],
}
const naoParticipante = { ...avaliacao, souParticipante: false, minhasEstatisticas: null, minhasNotas: [] }

const linha = (posicao: number, usuarioId: string, nome: string, valor: number) => ({ posicao, usuarioId, nome, posicaoEmCampo: 'MEI', valor })
const resultado = {
  publicadaEm: TERMINA,
  rankings: {
    nota: [linha(1, 'u1', 'Ana', 9), linha(2, 'u2', 'Bruno', 7.5), linha(3, 'u4', 'Dani', 6), linha(4, 'u3', 'Caio', 4)],
    gols: [linha(1, 'u2', 'Bruno', 3), linha(2, 'u1', 'Ana', 1), linha(3, 'u3', 'Caio', 0), linha(4, 'u4', 'Dani', 0)],
    assistencias: [],
    defesas: [],
    desarmes: [],
  },
  destaques: {
    melhorDaPartida: { usuarioId: 'u1', nome: 'Ana', valor: 9 },
    artilheiro: { usuarioId: 'u2', nome: 'Bruno', valor: 3 },
    garcom: null,
    paredao: null,
    xerife: { usuarioId: 'u3', nome: 'Caio', valor: 1 },
    bolaBucha: { usuarioId: 'u3', nome: 'Caio', valor: 4 },
  },
  meuResultado: { nota: 9, estatisticas: { gols: 1, assistencias: 2, defesas: 0, desarmes: 3 } },
  avaliacoes: 3,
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

const valorDe = (rotulo: string) => screen.getByRole('group', { name: rotulo }).querySelector('output')!.textContent
const estrelasDe = (nome: string) => screen.getByRole('radiogroup', { name: `Nota para ${nome}` })
const escolhida = (nome: string) => within(estrelasDe(nome)).queryByRole('radio', { checked: true })?.getAttribute('aria-label') ?? null
const postsPara = (pedidos: Request[], fim: string) => pedidos.filter((pedido) => pedido.method === 'POST' && pedido.url.endsWith(fim))

describe('avaliação do jogo', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  it('vem preenchida com minhas estatísticas e as notas que dei, com prazo e sigilo', async () => {
    abrirJogo(jogo)

    expect(await screen.findByRole('form', { name: 'Sua avaliação' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Avaliação' }).getAttribute('aria-selected')).toBe('true')
    expect(valorDe('Meus gols')).toBe('1')
    expect(valorDe('Meus desarmes')).toBe('2')
    expect(escolhida('Bruno')).toBe('4 estrelas')
    expect(escolhida('Caio')).toBeNull()
    // Eu não me avalio.
    expect(screen.queryByRole('radiogroup', { name: 'Nota para Ana' })).toBeNull()
    expect(screen.getByText('1 de 2')).toBeDefined()
    expect(screen.getByText('Suas notas são secretas: ninguém vê quem deu qual nota.')).toBeDefined()
    const prazo = screen.getByRole('timer', { name: 'Prazo da avaliação' })
    expect(prazo.textContent).toContain('11:00 · 21/12')
    expect(prazo.textContent).toContain('faltam 23 h 30 min')
  })

  it('envia as estatísticas e as notas no corpo certo; "Avaliou" só depois de enviar', async () => {
    const pedidos = abrirJogo(jogo, { [`PUT ${rotaDoJogo}/avaliacao`]: { status: 200, corpo: { ...avaliacao, jaAvaliei: true } } })
    await screen.findByRole('form', { name: 'Sua avaliação' })

    fireEvent.click(screen.getByRole('button', { name: 'Meus gols: mais 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Minhas defesas: mais 1' }))
    fireEvent.click(within(estrelasDe('Caio')).getByRole('radio', { name: '5 estrelas' }))
    expect(screen.getByText('2 de 2')).toBeDefined()
    expect(screen.queryByText('Avaliou')).toBeNull()
    clicar('Enviar avaliação')

    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(true))
    const envio = pedidos.find((pedido) => pedido.method === 'PUT')!
    expect(new URL(envio.url).pathname).toBe(`${rotaDoJogo}/avaliacao`)
    expect(await envio.json()).toEqual({
      estatisticas: { gols: 2, assistencias: 0, defesas: 1, desarmes: 2 },
      notas: [
        { usuarioId: 'u2', estrelas: 4 },
        { usuarioId: 'u3', estrelas: 5 },
      ],
    })
    expect(await screen.findByText('Avaliação enviada')).toBeDefined()
  })

  it('quem já avaliou vê o selo "Avaliou" e pode reenviar', async () => {
    abrirJogo(jogo, { [`GET ${rotaDoJogo}/avaliacao`]: { status: 200, corpo: { ...avaliacao, jaAvaliei: true } } })
    await screen.findByRole('form', { name: 'Sua avaliação' })

    expect(screen.getByText('Avaliou')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Reenviar avaliação' })).toBeDefined()
  })

  it('as estrelas mudam pelo teclado: setas, Home e End, com o foco junto', async () => {
    abrirJogo(jogo)
    await screen.findByRole('form', { name: 'Sua avaliação' })
    const grupo = estrelasDe('Caio')
    const primeira = within(grupo).getByRole('radio', { name: '1 estrela' })
    expect(primeira.tabIndex).toBe(0)

    fireEvent.keyDown(primeira, { key: 'ArrowRight' })
    expect(escolhida('Caio')).toBe('1 estrela')
    fireEvent.keyDown(primeira, { key: 'ArrowRight' })
    expect(escolhida('Caio')).toBe('2 estrelas')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('2 estrelas')
    fireEvent.keyDown(document.activeElement!, { key: 'End' })
    expect(escolhida('Caio')).toBe('5 estrelas')
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' })
    expect(escolhida('Caio')).toBe('5 estrelas')
    fireEvent.keyDown(document.activeElement!, { key: 'Home' })
    expect(escolhida('Caio')).toBe('1 estrela')
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' })
    expect(escolhida('Caio')).toBe('1 estrela')
    expect(within(grupo).getByRole('radio', { name: '1 estrela' }).tabIndex).toBe(0)
  })

  it('fora da fase aberta (409), a mensagem aparece no lugar', async () => {
    abrirJogo(jogo, { [`PUT ${rotaDoJogo}/avaliacao`]: { status: 409 } })
    await screen.findByRole('form', { name: 'Sua avaliação' })

    clicar('Enviar avaliação')

    expect((await screen.findByRole('alert')).textContent).toBe('A avaliação não está aberta: ela já fechou ou o ranking já saiu.')
  })

  it('quem não jogou não vê o formulário', async () => {
    abrirJogo(jogo, { [`GET ${rotaDoJogo}/avaliacao`]: { status: 200, corpo: naoParticipante } })

    expect(await screen.findByText('Você não jogou esta partida')).toBeDefined()
    expect(screen.queryByRole('form', { name: 'Sua avaliação' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Enviar avaliação' })).toBeNull()
    expect(screen.queryByRole('radiogroup')).toBeNull()
  })

  it('quem não é admin não vê o andamento, encerrar nem publicar', async () => {
    abrirJogo(jogo)
    await screen.findByRole('form', { name: 'Sua avaliação' })

    expect(screen.queryByRole('heading', { name: 'Andamento' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Encerrar avaliação' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Aprovar e publicar ranking' })).toBeNull()
  })

  it('nunca mostra média nem nota de outro antes da publicação', async () => {
    abrirJogo(jogoDoAdmin)
    await screen.findByRole('form', { name: 'Sua avaliação' })

    const texto = document.body.textContent ?? ''
    expect(texto).not.toMatch(/m[ée]dia/i)
    expect(texto).not.toMatch(/\d,\d/)
  })

  it('a aba Avaliação só existe depois do fim: antes, ?aba=avaliacao abre a Info', async () => {
    congelarRelogio('2026-12-20T08:00:00-03:00')
    abrirJogo({ ...jogo, situacao: 'agendado', avaliacao: { fase: 'aguardando', terminaEm: null, publicadaEm: null } })

    expect((await screen.findByRole('tab', { name: 'Info' })).getAttribute('aria-selected')).toBe('true')
    expect(screen.queryByRole('tab', { name: 'Avaliação' })).toBeNull()
    expect(screen.queryByRole('tab', { name: 'Resultados' })).toBeNull()
  })

  it('na Info, "Avaliar agora" leva à aba Avaliação', async () => {
    abrirJogo(jogo, {}, '')

    fireEvent.click(await screen.findByRole('button', { name: 'Avaliar agora' }))

    expect(await screen.findByRole('form', { name: 'Sua avaliação' })).toBeDefined()
  })
})

describe('avaliação: ações dos admins', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  it('mostra quantos avaliaram e quem falta', async () => {
    abrirJogo(jogoDoAdmin)

    expect(await screen.findByRole('heading', { name: 'Andamento' })).toBeDefined()
    expect(screen.getByText('1 de 3')).toBeDefined()
    const faltam = screen.getByRole('list', { name: 'Quem não avaliou' })
    expect(within(faltam).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Ana', 'Caio'])
    expect(screen.getByText(/o ranking sai sozinho às 11:00 · 21\/12/)).toBeDefined()
  })

  it('encerrar avaliação pede confirmação antes de chamar a API', async () => {
    const pedidos = abrirJogo(jogoDoAdmin, { [`POST ${rotaDoJogo}/avaliacao/encerrar`]: { status: 200, corpo: { ...avaliacao, fase: 'encerrada' } } })

    fireEvent.click(await screen.findByRole('button', { name: 'Encerrar avaliação' }))
    expect(screen.getByRole('group', { name: 'Confirmar: Encerrar avaliação' })).toBeDefined()
    expect(postsPara(pedidos, '/avaliacao/encerrar')).toHaveLength(0)
    clicar('Sim, encerrar')

    await waitFor(() => expect(postsPara(pedidos, '/avaliacao/encerrar')).toHaveLength(1))
    expect((await screen.findAllByText('Avaliação encerrada')).length).toBeGreaterThan(0)
  })

  it('aprovar e publicar pede confirmação; Voltar desiste; 409 avisa no lugar', async () => {
    const pedidos = abrirJogo(jogoDoAdmin, { [`POST ${rotaDoJogo}/ranking/publicar`]: { status: 409 } })

    fireEvent.click(await screen.findByRole('button', { name: 'Aprovar e publicar ranking' }))
    clicar('Voltar')
    expect(postsPara(pedidos, '/ranking/publicar')).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: 'Aprovar e publicar ranking' }))
    clicar('Sim, publicar')

    expect((await screen.findByRole('alert')).textContent).toBe('O jogo ainda não terminou ou o ranking já saiu.')
    expect(postsPara(pedidos, '/ranking/publicar')).toHaveLength(1)
  })

  it('publicar chama a rota e a página passa aos resultados', async () => {
    const publicado = { ...jogoDoAdmin, avaliacao: { fase: 'publicada', terminaEm: TERMINA, publicadaEm: '2026-12-20T11:30:00-03:00' } }
    const pedidos = abrirJogo(jogoDoAdmin, { [`POST ${rotaDoJogo}/ranking/publicar`]: { status: 200, corpo: resultado } })
    fireEvent.click(await screen.findByRole('button', { name: 'Aprovar e publicar ranking' }))

    // Depois de publicar, a API devolve o jogo publicado e o resultado.
    simularDepoisDePublicar(publicado)
    clicar('Sim, publicar')

    expect(await screen.findByRole('tab', { name: 'Resultados' })).toBeDefined()
    expect(await screen.findByRole('list', { name: 'Destaques da partida' })).toBeDefined()
    // O painel sai da tela com a troca de aba, mas o aviso aparece mesmo assim.
    expect(await screen.findByText('Ranking publicado')).toBeDefined()
    expect(postsPara(pedidos, '/ranking/publicar')).toHaveLength(1)
  })

  it('avaliação encerrada: aviso para todos e, para o admin, só publicar', async () => {
    const encerrada = { ...avaliacao, fase: 'encerrada' }
    abrirJogo({ ...jogoDoAdmin, avaliacao: { ...jogo.avaliacao, fase: 'encerrada' } }, { [`GET ${rotaDoJogo}/avaliacao`]: { status: 200, corpo: encerrada } })

    expect(await screen.findByText('A avaliação fechou')).toBeDefined()
    expect(screen.queryByRole('form', { name: 'Sua avaliação' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Encerrar avaliação' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Aprovar e publicar ranking' })).toBeDefined()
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

describe('resultados do jogo', () => {
  beforeEach(() => congelarRelogio('2026-12-20T13:00:00-03:00'))
  const publicado = { ...jogo, avaliacao: { fase: 'publicada', terminaEm: TERMINA, publicadaEm: TERMINA } }

  it('mostra os destaques que existem, com nota "9,0"; nulos somem', async () => {
    abrirJogo(publicado, { [`GET ${rotaDoJogo}/resultado`]: { status: 200, corpo: resultado } }, 'resultados')

    const destaques = await screen.findByRole('list', { name: 'Destaques da partida' })
    const cartoes = within(destaques).getAllByRole('listitem')
    expect(cartoes.map((cartao) => cartao.querySelector('.destaque-da-partida__titulo')!.textContent)).toEqual(['Melhor da partida', 'Artilheiro', 'Xerife', 'Bola Bucha'])
    expect(cartoes[0].className).toContain('destaque-da-partida--inform')
    expect(within(cartoes[0]).getByText('Nota 9,0')).toBeDefined()
    expect(within(cartoes[1]).getByText('3 gols')).toBeDefined()
    expect(within(cartoes[2]).getByText('1 desarme')).toBeDefined()
    expect(cartoes[3].className).toContain('destaque-da-partida--bucha')
    expect(within(cartoes[3]).getByText('Nota 4,0')).toBeDefined()
  })

  it('pódio e lista por nota; o seletor troca para Gols', async () => {
    abrirJogo(publicado, { [`GET ${rotaDoJogo}/resultado`]: { status: 200, corpo: resultado } }, 'resultados')

    const podio = await screen.findByRole('list', { name: 'Pódio' })
    expect(within(podio).getAllByRole('listitem').map((lugar) => lugar.querySelector('.podio__nome')!.textContent)).toEqual(['Ana', 'Bruno', 'Dani'])
    expect(within(podio).getByText('7,5')).toBeDefined()
    const demais = screen.getByRole('list', { name: 'Demais colocados' })
    expect(within(demais).getByText('Caio')).toBeDefined()
    expect(within(demais).getByText('4,0')).toBeDefined()

    fireEvent.click(screen.getByRole('tab', { name: 'Gols' }))
    expect(within(screen.getByRole('list', { name: 'Pódio' })).getAllByRole('listitem')[0].textContent).toContain('Bruno')
    expect(within(screen.getByRole('list', { name: 'Pódio' })).getAllByRole('listitem')[0].querySelector('.podio__valor')!.textContent).toBe('3')

    fireEvent.click(screen.getByRole('tab', { name: 'Assistências' }))
    expect(screen.getByText('Ninguém recebeu nota nesta partida.')).toBeDefined()
  })

  it('meu resultado e os números da partida', async () => {
    abrirJogo(publicado, { [`GET ${rotaDoJogo}/resultado`]: { status: 200, corpo: resultado } }, 'resultados')

    const meu = await screen.findByRole('region', { name: 'Meu resultado' })
    expect(within(meu).getByText('9,0')).toBeDefined()
    const numeros = screen.getByRole('region', { name: 'Números da partida' })
    expect([...numeros.querySelectorAll('dd')].map((valor) => valor.textContent)).toEqual(['3', '4', '1'])
    expect(numeros.textContent).toContain('Não avaliaram: Caio')
  })

  it('o link antigo ?aba=avaliacao abre os resultados depois da publicação', async () => {
    abrirJogo(publicado, { [`GET ${rotaDoJogo}/resultado`]: { status: 200, corpo: resultado } }, 'avaliacao')

    expect((await screen.findByRole('tab', { name: 'Resultados' })).getAttribute('aria-selected')).toBe('true')
    expect(screen.queryByRole('tab', { name: 'Avaliação' })).toBeNull()
  })

  it('ainda não publicado (409): avisa no lugar', async () => {
    abrirJogo(publicado, { [`GET ${rotaDoJogo}/resultado`]: { status: 409 } }, 'resultados')

    expect(await screen.findByText('O ranking ainda não saiu')).toBeDefined()
  })
})

describe('cartão da home com a avaliação', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  const comAvaliacao = (fase: string, jaAvaliei: boolean) => ({
    ...jogoDoMensal,
    situacao: 'finalizado',
    avaliacao: { fase, terminaEm: TERMINA, publicadaEm: fase === 'publicada' ? TERMINA : null },
    jaAvaliei,
  })

  function abrirHome(jogoResumo: object) {
    logar()
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
      'GET /mensais': { status: 200, corpo: [] },
      'GET /jogos/proximos': { status: 200, corpo: [jogoResumo] },
    })
    abrir('/')
  }

  it('aberta e sem avaliar: "Avalie até 11:00 · 21/12" e o botão leva à avaliação', async () => {
    abrirHome(comAvaliacao('aberta', false))

    const proximas = await screen.findByRole('region', { name: 'Próximas peladas' })
    expect(await within(proximas).findByText('Avalie até 11:00 · 21/12')).toBeDefined()
    expect(within(proximas).getByRole('link', { name: 'Avaliar jogadores' }).getAttribute('href')).toBe(`${rotaDoJogo}?aba=avaliacao`)
  })

  it('já avaliado: "Avaliação enviada"', async () => {
    abrirHome(comAvaliacao('aberta', true))

    const proximas = await screen.findByRole('region', { name: 'Próximas peladas' })
    expect(await within(proximas).findByText('Avaliação enviada')).toBeDefined()
    expect(within(proximas).queryByRole('link', { name: 'Avaliar jogadores' })).toBeNull()
    expect(within(proximas).getByRole('link', { name: 'Ver detalhes da pelada' })).toBeDefined()
  })

  it('publicado: "Ver resultados"', async () => {
    abrirHome(comAvaliacao('publicada', true))

    const proximas = await screen.findByRole('region', { name: 'Próximas peladas' })
    expect((await within(proximas).findByRole('link', { name: 'Ver resultados' })).getAttribute('href')).toBe(`${rotaDoJogo}?aba=resultados`)
  })
})

describe('formatarNota', () => {
  it('uma casa e vírgula', () => {
    expect(formatarNota(9)).toBe('9,0')
    expect(formatarNota('7.5')).toBe('7,5')
  })
})
