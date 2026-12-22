import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, jogador, jogoCompleto, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'

const rotaDoJogo = `/jogos/${jogoDoMensal.id}`
const rotaDaAvaliacao = `${rotaDoJogo}/avaliacao`
const TERMINA = '2026-12-21T11:00:00-03:00'
const RASCUNHO = `futmoleque.avaliacao.${perfilCompleto.id}.${jogoDoMensal.id}`

const jogo = {
  ...jogoCompleto,
  situacao: 'finalizado',
  avaliacao: { fase: 'aberta', terminaEm: TERMINA, publicadaEm: null },
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
  organizador: { id: 'u2', nome: 'Bruno', avaliacoes: 0 },
  jogadores: [jogador('u1', 'Ana'), jogador('u2', 'Bruno', { posicao: 'GOL', origem: 'organizador', administrador: true }), jogador('u3', 'Caio', { posicao: 'ATA' })],
}
const jogoQueOrganizo = { ...jogo, organizador: { id: 'u1', nome: 'Ana', avaliacoes: 0 } }

const participante = (usuarioId: string, nome: string, posicao: string, mudancas = {}) => ({
  usuarioId,
  nome,
  nomeCompleto: `${nome} Silva`,
  posicao,
  fotoAtualizadaEm: null,
  avaliou: false,
  souEu: false,
  semConta: false,
  ...mudancas,
})
const ANA = participante('u1', 'Ana', 'MEI', { souEu: true })
const BRUNO = participante('u2', 'Bruno', 'GOL')
const CAIO = participante('u3', 'Caio', 'ATA', { semConta: true })

const avaliacao = {
  fase: 'aberta',
  terminaEm: TERMINA,
  publicadaEm: null,
  souParticipante: true,
  jaAvaliei: false,
  minhasEstatisticas: { gols: 1, assistencias: 0, defesas: 0, desarmes: 2 },
  minhasNotas: [] as object[],
  minhaExperiencia: null as object | null,
  participantes: [ANA, BRUNO, CAIO],
  avaliacoes: 0,
  avaliadores: 2,
  quemNaoAvaliou: ['Ana', 'Bruno'],
}
const jaAvaliada = {
  ...avaliacao,
  jaAvaliei: true,
  minhaExperiencia: { positiva: false, comentario: 'Atrasou.' },
  minhasNotas: [
    { usuarioId: 'u2', estrelas: 4 },
    { usuarioId: 'u3', estrelas: 2 },
  ],
}

const numeros = (usuarioId: string, gols: number, assistencias: number, defesas: number, desarmes: number) => ({ usuarioId, nome: usuarioId, nomeCompleto: usuarioId, posicao: null, fotoAtualizadaEm: null, semConta: false, time: null, avaliou: false, gols, assistencias, defesas, desarmes })
const sumula = [numeros('u1', 1, 0, 0, 2), numeros('u2', 0, 1, 7, 3), numeros('u3', 4, 2, 0, 5)]

type Extras = Parameters<typeof simularApi>[0]

function abrirAvaliacao({ etapa = '', doJogo = jogo as object, daAvaliacao = avaliacao as object, extras = {} as Extras } = {}) {
  logar()
  // O mesmo objeto o tempo todo: um teste pode trocar a resposta no meio.
  const respostas: Extras = {
    'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
    [`GET ${rotaDoJogo}`]: { status: 200, corpo: doJogo },
    [`GET ${rotaDaAvaliacao}`]: { status: 200, corpo: daAvaliacao },
    [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: sumula },
    ...extras,
  }
  const pedidos = simularApi(respostas)
  abrir(`${rotaDoJogo}/avaliar${etapa && `?etapa=${etapa}`}`)
  return { pedidos, respostas }
}

const envios = (pedidos: Request[]) => pedidos.filter((pedido) => pedido.method === 'PUT' && pedido.url.endsWith('/avaliacao'))
const estrelasDe = (nome: string) => screen.getByRole<HTMLInputElement>('slider', { name: `Nota para ${nome}` })
const escolhida = (nome: string) => estrelasDe(nome).getAttribute('aria-valuetext')

/** As estrelas ocupam 200 px na tela de teste: 40 px cada. */
const LARGURA = 200
const naNota = (estrelas: number) => ({ clientX: (estrelas / 5) * LARGURA - 5 })
function palcoDas(nome: string) {
  const palco = estrelasDe(nome).parentElement!
  palco.getBoundingClientRect = () => ({ left: 0, width: LARGURA }) as DOMRect
  palco.setPointerCapture = () => {} // o jsdom só prende ponteiros de verdade
  return palco
}
/** Um toque: a metade esquerda da estrela é a meia. */
function darNota(nome: string, estrelas: number) {
  fireEvent.pointerDown(palcoDas(nome), naNota(estrelas))
  fireEvent.pointerUp(palcoDas(nome), naNota(estrelas))
}
const numerosDe = async (nome: string) =>
  waitFor(() => {
    const quadro = screen.getByLabelText(`Números de ${nome} na partida`)
    expect(quadro.getAttribute('aria-busy')).toBe('false')
    return within(quadro)
      .getAllByRole('definition')
      .map((valor) => valor.textContent)
  })
const meuValor = (rotulo: string) => screen.getByRole('group', { name: rotulo }).querySelector('output')!.textContent
const pergunta = () => screen.findByRole('heading', { name: 'Como foi sua experiência neste jogo?' })

describe('avaliar em etapas', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  it('do começo ao fim: experiência, meus números, notas e o envio, que volta ao jogo', async () => {
    const { pedidos, respostas } = abrirAvaliacao()
    respostas[`PUT ${rotaDaAvaliacao}`] = { status: 200, corpo: jaAvaliada }

    await pergunta()
    expect(screen.getByRole('button', { name: 'Continuar' })).toHaveProperty('disabled', true)
    clicar('Positiva')
    preencher('Comentário (opcional)', '  Começou na hora. ')
    clicar('Continuar')

    expect(screen.getByRole('heading', { name: 'Estatísticas', level: 1 })).toBeDefined()
    clicar('Meus gols: mais 1')
    clicar('Meus desarmes: menos 1')
    expect(meuValor('Meus gols')).toBe('2')
    clicar('Continuar')

    darNota('Bruno', 5)
    await screen.findByRole('slider', { name: 'Nota para Caio' })
    expect(envios(pedidos)).toHaveLength(0)
    darNota('Caio', 2.5)

    await screen.findByRole('heading', { name: /É isso, fim de papo!/ })
    expect(screen.getByText(/ele sai sozinho às 11:00 · 21\/12/)).toBeDefined()
    respostas[`GET ${rotaDaAvaliacao}`] = { status: 200, corpo: jaAvaliada }
    clicar('Finalizar e salvar')

    expect(await screen.findByText('Avaliação enviada')).toBeDefined()
    expect(await envios(pedidos)[0].json()).toEqual({
      estatisticas: { gols: 2, assistencias: 0, defesas: 0, desarmes: 1 },
      notas: [
        { usuarioId: 'u2', estrelas: 5 },
        { usuarioId: 'u3', estrelas: 2.5 },
      ],
      experiencia: { positiva: true, comentario: 'Começou na hora.' },
    })
    expect(sessionStorage.getItem(RASCUNHO)).toBeNull()
    expect((await screen.findByRole('tab', { name: 'Estatísticas' })).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('tab', { name: 'Info' }))
    expect(await screen.findByText('Aguardando os votos...')).toBeDefined()
  })

  it('embaixo da carta, os números de quem está sendo avaliado, que mudam ao passar de carta', async () => {
    abrirAvaliacao({ etapa: 'notas' })

    await screen.findByRole('slider', { name: 'Nota para Bruno' })
    const quadro = screen.getByLabelText('Números de Bruno na partida')
    expect(within(quadro).getAllByRole('term').map((rotulo) => rotulo.textContent)).toEqual(['Gols', 'Assistências', 'Defesas', 'Desarmes'])
    expect(await numerosDe('Bruno')).toEqual(['0', '1', '7', '3'])

    clicar('Próximo')
    expect(await numerosDe('Caio')).toEqual(['4', '2', '0', '5'])
    expect(screen.getByText('Caio Silva')).toBeDefined()
    expect(screen.getByText('Atacante · sem conta')).toBeDefined()

    fireEvent.keyDown(screen.getByRole('group', { name: 'Jogadores para avaliar' }), { key: 'ArrowLeft' })
    expect(await numerosDe('Bruno')).toEqual(['0', '1', '7', '3'])
  })

  it('sem os números da partida, avisa, tenta de novo e deixa dar a nota', async () => {
    const { respostas } = abrirAvaliacao({ etapa: 'notas', extras: { [`GET ${rotaDoJogo}/estatisticas`]: { status: 500 } } })

    expect((await screen.findByRole('alert')).textContent).toContain('Não deu para carregar os números da partida.')
    expect(estrelasDe('Bruno')).toBeDefined()
    respostas[`GET ${rotaDoJogo}/estatisticas`] = { status: 200, corpo: sumula }
    clicar('Tentar de novo')
    expect(await numerosDe('Bruno')).toEqual(['0', '1', '7', '3'])
  })

  it('arrastar enche de meia em meia e só soltar decide, sem trocar de carta no caminho', async () => {
    const { pedidos } = abrirAvaliacao({ etapa: 'notas' })
    await screen.findByRole('slider', { name: 'Nota para Bruno' })
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const palco = palcoDas('Bruno')

    fireEvent.pointerDown(palco, naNota(1))
    expect(screen.getByText('1 estrela')).toBeDefined()
    fireEvent.pointerMove(palco, naNota(3))
    fireEvent.pointerMove(palco, naNota(3.5))
    act(() => void vi.advanceTimersByTime(2000))
    expect(screen.getByText('3,5 estrelas')).toBeDefined()
    expect(palco.querySelectorAll('.estrela__acesa')).toHaveLength(4)
    expect(palco.querySelectorAll<SVGElement>('.estrela__acesa')[3].style.clipPath).toMatch(/^inset\(0\w* 50% /)
    expect(escolhida('Bruno')).toBe('Sem nota') // ainda não soltou

    fireEvent.pointerUp(palco, naNota(3.5))
    expect(escolhida('Bruno')).toBe('3,5 estrelas')
    act(() => void vi.advanceTimersByTime(2000))
    expect(estrelasDe('Caio')).toBeDefined()
    expect(pedidos.every((pedido) => pedido.method === 'GET')).toBe(true)
  })

  it('fora das pontas vale meia ou 5; rolar a página (toque cancelado) não dá nota', async () => {
    abrirAvaliacao({ etapa: 'notas' })
    await screen.findByRole('slider', { name: 'Nota para Bruno' })
    const palco = palcoDas('Bruno')

    fireEvent.pointerDown(palco, naNota(4))
    fireEvent.pointerCancel(palco)
    expect(escolhida('Bruno')).toBe('Sem nota')
    fireEvent.pointerDown(palco, { clientX: -30 })
    expect(screen.getByText('Meia estrela')).toBeDefined()
    fireEvent.pointerMove(palco, { clientX: LARGURA + 80 })
    fireEvent.pointerUp(palco, { clientX: LARGURA + 80 })
    expect(escolhida('Bruno')).toBe('5 estrelas')
  })

  it('pelo teclado, o controle anda de meia em meia sem trocar de carta; Enter decide', async () => {
    abrirAvaliacao({ etapa: 'notas' })
    const controle = await screen.findByRole<HTMLInputElement>('slider', { name: 'Nota para Bruno' })
    expect([controle.min, controle.max, controle.step]).toEqual(['0', '5', '0.5'])
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })

    fireEvent.change(controle, { target: { value: '2.5' } })
    act(() => void vi.advanceTimersByTime(2000))
    expect(escolhida('Bruno')).toBe('2,5 estrelas')
    fireEvent.change(controle, { target: { value: '0' } }) // Home: a menor nota é meia
    expect(escolhida('Bruno')).toBe('Meia estrela')

    fireEvent.keyDown(controle, { key: 'Enter' })
    act(() => void vi.advanceTimersByTime(2000))
    expect(estrelasDe('Caio')).toBeDefined()
  })

  it('voltar uma etapa não perde nada', async () => {
    abrirAvaliacao()
    await pergunta()
    expect(screen.queryByRole('button', { name: 'Voltar uma etapa' })).toBeNull()
    clicar('Negativa')
    preencher('Comentário (opcional)', 'Faltou bola.')
    clicar('Continuar')
    clicar('Minhas defesas: mais 1')
    clicar('Continuar')
    clicar('Voltar uma etapa')

    await waitFor(() => expect(meuValor('Minhas defesas')).toBe('1'))
    clicar('Voltar uma etapa')
    await pergunta()
    expect(screen.getByRole('button', { name: 'Negativa' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByLabelText('Comentário (opcional)')).toHaveProperty('value', 'Faltou bola.')
  })

  it('fechar no X guarda o rascunho, e abrir de novo traz tudo', async () => {
    abrirAvaliacao({ etapa: 'notas' })
    await screen.findByRole('slider', { name: 'Nota para Bruno' })
    darNota('Bruno', 4)
    clicar('Fechar')
    fireEvent.click((await screen.findAllByRole('link', { name: 'Avaliar jogadores' }))[0])

    await pergunta()
    clicar('Positiva')
    clicar('Continuar')
    clicar('Continuar')
    // Começa em quem ainda está sem nota.
    expect(estrelasDe('Caio')).toBeDefined()
    clicar('Anterior')
    expect(escolhida('Bruno')).toBe('4 estrelas')
  })

  it('o rascunho é de cada usuário', async () => {
    sessionStorage.setItem(`futmoleque.avaliacao.outra-pessoa.${jogoDoMensal.id}`, JSON.stringify({ notas: { u2: 1 } }))
    abrirAvaliacao({ etapa: 'notas' })

    await screen.findByRole('slider', { name: 'Nota para Bruno' })
    expect(escolhida('Bruno')).toBe('Sem nota')
  })

  it('quem já avaliou revê tudo preenchido e reenvia', async () => {
    const { pedidos } = abrirAvaliacao({ daAvaliacao: jaAvaliada, extras: { [`PUT ${rotaDaAvaliacao}`]: { status: 200, corpo: jaAvaliada } } })

    await pergunta()
    expect(screen.getByRole('button', { name: 'Negativa' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByLabelText('Comentário (opcional)')).toHaveProperty('value', 'Atrasou.')
    clicar('Continuar')
    expect(meuValor('Meus desarmes')).toBe('2')
    clicar('Continuar')
    expect(escolhida('Bruno')).toBe('4 estrelas')
    clicar('Continuar')
    clicar('Finalizar e salvar')

    await waitFor(() => expect(envios(pedidos)).toHaveLength(1))
    expect(await envios(pedidos)[0].json()).toEqual({ estatisticas: jaAvaliada.minhasEstatisticas, notas: jaAvaliada.minhasNotas, experiencia: jaAvaliada.minhaExperiencia })
  })

  it('quem organiza pula a experiência e nunca a envia', async () => {
    const { pedidos } = abrirAvaliacao({ doJogo: jogoQueOrganizo, daAvaliacao: { ...jaAvaliada, minhaExperiencia: null }, extras: { [`PUT ${rotaDaAvaliacao}`]: { status: 200, corpo: jaAvaliada } } })

    expect(await screen.findByRole('heading', { name: 'Estatísticas', level: 1 })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Voltar uma etapa' })).toBeNull()
    clicar('Continuar')
    clicar('Continuar')
    clicar('Finalizar e salvar')

    await waitFor(() => expect(envios(pedidos)).toHaveLength(1))
    expect(await envios(pedidos)[0].json()).not.toHaveProperty('experiencia')
  })

  it('faltando nota, diz quantos e leva até ele; dá para salvar assim mesmo', async () => {
    const { pedidos } = abrirAvaliacao({ etapa: 'fim', daAvaliacao: { ...avaliacao, minhasNotas: [{ usuarioId: 'u2', estrelas: 4 }] }, extras: { [`PUT ${rotaDaAvaliacao}`]: { status: 200, corpo: avaliacao } } })

    expect(await screen.findByRole('heading', { name: 'Falta 1 jogador' })).toBeDefined()
    expect(screen.getByText(/Sem nota ainda: Caio\./)).toBeDefined()
    clicar('Avaliar quem falta')
    expect(estrelasDe('Caio')).toBeDefined()
    clicar('Continuar')
    clicar('Salvar assim mesmo')

    expect(await screen.findByText('Falta dar nota a 1 jogador.')).toBeDefined()
    expect(((await envios(pedidos)[0].json()) as { notas: object[] }).notas).toEqual([{ usuarioId: 'u2', estrelas: 4 }])
  })

  it('só eu joguei: não há etapa de notas', async () => {
    abrirAvaliacao({ etapa: 'estatisticas', daAvaliacao: { ...avaliacao, participantes: [ANA] } })
    await screen.findByRole('heading', { name: 'Estatísticas', level: 1 })
    clicar('Continuar')
    expect(screen.getByRole('button', { name: 'Finalizar e salvar' })).toBeDefined()
  })

  it('nunca mostra média, e diz que a nota é secreta', async () => {
    abrirAvaliacao({ etapa: 'notas' })
    await numerosDe('Bruno').catch(() => screen.findByRole('radiogroup'))
    expect(screen.getByText(/a nota é secreta/)).toBeDefined()
    expect(document.body.textContent).not.toMatch(/m[ée]dia|\d,\d/i)
    clicar('Continuar')
    expect(screen.getByText('Suas notas são secretas: ninguém vê quem deu qual nota.')).toBeDefined()
  })
})

describe('avaliar: não fui, recusas e quem não avalia', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))
  const naoFui = `POST ${rotaDaAvaliacao}/nao-fui`

  it('"Não fui" explica na folha e só então chama a API; apaga o rascunho e volta ao jogo', async () => {
    const fora = { ...avaliacao, souParticipante: false, minhasEstatisticas: null, participantes: [BRUNO, CAIO] }
    const { pedidos, respostas } = abrirAvaliacao({ etapa: 'estatisticas', extras: { [naoFui]: { status: 200, corpo: fora } } })
    await screen.findByRole('heading', { name: 'Estatísticas', level: 1 })
    clicar('Meus gols: mais 1')
    clicar('Não fui ao jogo')

    expect(screen.getByRole('dialog', { name: 'Não fui ao jogo' }).textContent).toContain('Não dá para desfazer.')
    expect(pedidos.some((pedido) => pedido.method === 'POST')).toBe(false)
    respostas[`GET ${rotaDaAvaliacao}`] = { status: 200, corpo: fora }
    clicar('Confirmar que não fui')

    expect(await screen.findByText('Você saiu da lista de quem jogou.')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/avaliacao/nao-fui'))).toBe(true)
    expect(sessionStorage.getItem(RASCUNHO)).toBeNull()
    expect(await screen.findByRole('tab', { name: 'Info' })).toBeDefined()
  })

  it('se o "Não fui" falhar, a folha fica aberta com o motivo', async () => {
    abrirAvaliacao({ etapa: 'estatisticas', extras: { [naoFui]: { status: 500 } } })
    await screen.findByRole('heading', { name: 'Estatísticas', level: 1 })
    clicar('Não fui ao jogo')
    clicar('Confirmar que não fui')

    expect(await screen.findByRole('alert')).toBeDefined()
    expect(screen.getByRole('dialog', { name: 'Não fui ao jogo' })).toBeDefined()
  })

  it('alguém marcou "Não fui" enquanto eu avaliava: tira a nota dele, avisa e deixa reenviar', async () => {
    const recusa = { status: 400, corpo: { errors: { 'Notas[1].UsuarioId': ['Só dá para avaliar quem jogou.'] } } }
    const { pedidos, respostas } = abrirAvaliacao({ etapa: 'notas', doJogo: jogoQueOrganizo, extras: { [`PUT ${rotaDaAvaliacao}`]: recusa } })
    await screen.findByRole('slider', { name: 'Nota para Bruno' })
    darNota('Bruno', 5)
    await screen.findByRole('slider', { name: 'Nota para Caio' })
    darNota('Caio', 1)
    await screen.findByRole('button', { name: 'Finalizar e salvar' })
    respostas[`GET ${rotaDaAvaliacao}`] = { status: 200, corpo: { ...avaliacao, participantes: [ANA, BRUNO] } }
    clicar('Finalizar e salvar')

    expect((await screen.findByRole('alert')).textContent).toBe('Um jogador avisou que não foi ao jogo e saiu da avaliação. Nada foi enviado ainda: salve de novo.')
    expect(JSON.parse(sessionStorage.getItem(RASCUNHO)!)).toEqual({ notas: { u2: 5 } })

    respostas[`PUT ${rotaDaAvaliacao}`] = { status: 200, corpo: jaAvaliada }
    clicar('Finalizar e salvar')
    expect(await screen.findByText('Avaliação enviada')).toBeDefined()
    expect(((await envios(pedidos)[1].json()) as { notas: object[] }).notas).toEqual([{ usuarioId: 'u2', estrelas: 5 }])
  })

  it('fechou antes de eu enviar (409): avisa e mostra que a avaliação acabou', async () => {
    const { respostas } = abrirAvaliacao({ etapa: 'fim', daAvaliacao: jaAvaliada, extras: { [`PUT ${rotaDaAvaliacao}`]: { status: 409 } } })
    await screen.findByRole('button', { name: 'Finalizar e salvar' })
    respostas[`GET ${rotaDaAvaliacao}`] = { status: 200, corpo: { ...jaAvaliada, fase: 'encerrada' } }
    clicar('Finalizar e salvar')

    expect(await screen.findByText('Avaliação não enviada')).toBeDefined()
    expect(await screen.findByRole('heading', { name: 'A votação fechou' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Finalizar e salvar' })).toBeNull()
  })

  it.each([
    ['quem não jogou', 'aberta', false, 'Você não jogou esta partida', 'Voltar ao jogo'],
    ['antes do fim', 'aguardando', true, 'A votação ainda não abriu', 'Voltar ao jogo'],
    ['no lançamento', 'lancamento', true, 'A votação ainda não abriu', 'Voltar ao jogo'],
    ['encerrada', 'encerrada', true, 'A votação fechou', 'Voltar ao jogo'],
    ['publicada', 'publicada', true, 'O ranking já saiu', 'Ver ranking'],
  ])('%s: explica e não mostra as etapas', async (_, fase, jogou, titulo, saida) => {
    abrirAvaliacao({ daAvaliacao: { ...avaliacao, fase, souParticipante: jogou, participantes: jogou ? [ANA, BRUNO] : [BRUNO, CAIO] } })

    expect(await screen.findByRole('heading', { name: titulo })).toBeDefined()
    expect(screen.getByRole('link', { name: saida })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Continuar' })).toBeNull()
  })
})

describe('caminhos até a avaliação', () => {
  beforeEach(() => congelarRelogio('2026-12-20T11:30:00-03:00'))

  function abrirPagina(rota: string, doJogo: object = jogo, daAvaliacao: object = avaliacao) {
    logar()
    simularApi({
      'GET /contas/perfil': { status: 200, corpo: perfilCompleto },
      [`GET ${rotaDoJogo}`]: { status: 200, corpo: doJogo },
      [`GET ${rotaDaAvaliacao}`]: { status: 200, corpo: daAvaliacao },
      [`GET ${rotaDoJogo}/estatisticas`]: { status: 200, corpo: sumula },
    })
    abrir(rota)
  }

  it('o link antigo ?aba=avaliacao abre a tela nova', async () => {
    abrirPagina(`${rotaDoJogo}?aba=avaliacao`)
    expect(await pergunta()).toBeDefined()
  })

  it('na Info, quem já avaliou pode rever; quem não jogou, não', async () => {
    abrirPagina(rotaDoJogo, jogo, jaAvaliada)
    fireEvent.click(await screen.findByRole('link', { name: 'Rever minha avaliação' }))
    expect(await pergunta()).toBeDefined()
    cleanup()

    abrirPagina(rotaDoJogo, jogo, { ...avaliacao, souParticipante: false })
    expect(await screen.findByText('Aguardando os votos...')).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Rever minha avaliação' })).toBeNull()
  })

  it('antes do fim, o link antigo abre a Info', async () => {
    congelarRelogio('2026-12-20T08:00:00-03:00')
    abrirPagina(`${rotaDoJogo}?aba=avaliacao`, { ...jogo, situacao: 'agendado', avaliacao: { fase: 'aguardando', terminaEm: null, publicadaEm: null } })

    expect((await screen.findByRole('tab', { name: 'Info' })).getAttribute('aria-selected')).toBe('true')
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('nas Estatísticas, quem não é admin avalia, sem encerrar nem publicar', async () => {
    abrirPagina(`${rotaDoJogo}?aba=estatisticas`)

    expect(await screen.findByText('Período de avaliação...')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Avaliar jogadores' }).getAttribute('href')).toBe(`${rotaDoJogo}/avaliar`)
    expect(screen.queryByRole('button', { name: /encerrar|publicar/i })).toBeNull()
  })
})
