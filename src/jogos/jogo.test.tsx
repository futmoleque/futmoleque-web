import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, clicar, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { fichaDoJogo, formatoDoJogo } from './detalhes.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const rotaDoJogo = `/jogos/${jogoDoMensal.id}`

const jogo = {
  id: jogoDoMensal.id,
  mensalId: jogoDoMensal.mensalId,
  nomeDoMensal: 'Pelada de Domingo',
  tipo: 'mensal',
  dados: dadosDoJogo,
  inicio: '2026-12-20T09:00:00-03:00',
  fim: '2026-12-20T11:00:00-03:00',
  situacao: 'agendado',
  souOrganizador: false,
  codigoConvite: null,
  minhaPresenca: { resposta: 'pendente', posicaoNaEspera: null },
  jogadores: [
    { id: 'u1', nome: 'Ana', posicao: 'MEI', origem: 'organizador', resposta: 'vou', posicaoNaEspera: null },
    { id: 'u2', nome: 'Bruno', posicao: 'GOL', origem: 'mensalista', resposta: 'vou', posicaoNaEspera: null },
    { id: 'u3', nome: 'Caio', posicao: 'ATA', origem: 'convidado', resposta: 'vou', posicaoNaEspera: 2 },
    { id: 'u4', nome: 'Duda', posicao: null, origem: 'mensalista', resposta: 'vou', posicaoNaEspera: 1 },
    { id: 'u5', nome: 'Edu', posicao: 'ZAG', origem: 'mensalista', resposta: 'naoVou', posicaoNaEspera: null },
    { id: 'u6', nome: 'Fábio', posicao: 'ALA', origem: 'convidado', resposta: 'pendente', posicaoNaEspera: null },
  ],
}

const avulsoSolto = { ...jogo, mensalId: null, nomeDoMensal: null, tipo: 'avulso', souOrganizador: true, codigoConvite: 'PDA-7K3Q' }

const abrirJogo = (corpo: object, extras = {}) => {
  logar()
  const pedidos = simularApi({ ...perfil, [`GET ${rotaDoJogo}`]: { status: 200, corpo }, ...extras })
  abrir(rotaDoJogo)
  return pedidos
}

const lista = (nome: string) => screen.getByRole('region', { name: nome })

describe('página do jogo', () => {
  // Véspera do jogo de exemplo (20/12 às 09:00): presença aberta.
  beforeEach(() => congelarRelogio())

  it('mostra os dados do jogo e as listas de jogadores', async () => {
    abrirJogo(jogo)

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
    expect(screen.getByText('Domingo, 20/12 · 09:00 às 11:00')).toBeDefined()
    expect(screen.getByText('6x6 · Society')).toBeDefined()
    expect(screen.getByText(/R\$\s25,00/)).toBeDefined()
    expect(screen.getByRole('link', { name: 'Pelada de Domingo' }).getAttribute('href')).toBe(`/mensais/${jogo.mensalId}`)
    expect(screen.getByText('Responda · 2/14 jogadores')).toBeDefined()

    expect(within(lista('Confirmados')).getByText('2 de 14 vagas')).toBeDefined()
    expect(within(lista('Confirmados')).getByText('Organizador')).toBeDefined()
    expect(within(lista('Confirmados')).getByText('Goleiro')).toBeDefined()
    const espera = within(lista('Na espera')).getAllByRole('listitem')
    expect(espera.map((item) => item.querySelector('strong')?.textContent)).toEqual(['1º · Duda', '2º · Caio'])
    expect(within(lista('Não vão')).getByText('Edu')).toBeDefined()
    expect(within(lista('Sem resposta')).getByText('Fábio')).toBeDefined()

    expect(screen.queryByRole('button', { name: 'Cancelar jogo' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Ana vai' })).toBeNull()
  })

  it('Vou manda a resposta para a API', async () => {
    const pedidos = abrirJogo(jogo, { [`PUT ${rotaDoJogo}/presenca`]: { status: 200, corpo: jogo } })

    fireEvent.click(await screen.findByRole('button', { name: 'Vou' }))

    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(true))
    const pedido = pedidos.find((item) => item.method === 'PUT')!
    expect(new URL(pedido.url).pathname).toBe(`${rotaDoJogo}/presenca`)
    expect(await pedido.json()).toEqual({ resposta: 'vou' })
  })

  it('com o jogo já começado (409), mostra a mensagem da API', async () => {
    abrirJogo(jogo, { [`PUT ${rotaDoJogo}/presenca`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já começou.' } } })

    fireEvent.click(await screen.findByRole('button', { name: 'Não vou' }))

    expect((await screen.findByRole('alert')).textContent).toContain('O jogo já começou.')
  })

  it('o organizador ajusta a presença, edita e cancela com confirmação', async () => {
    const pedidos = abrirJogo(
      { ...jogo, souOrganizador: true },
      {
        [`PUT ${rotaDoJogo}/jogadores/u6/presenca`]: { status: 200, corpo: jogo },
        [`POST ${rotaDoJogo}/cancelar`]: { status: 409, corpo: { title: 'Conflict', detail: 'O jogo já foi cancelado.' } },
      },
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Fábio vai' }))
    await waitFor(() => expect(pedidos.some((pedido) => pedido.url.endsWith('/jogadores/u6/presenca'))).toBe(true))
    expect(await pedidos.find((pedido) => pedido.url.endsWith('/jogadores/u6/presenca'))!.json()).toEqual({ resposta: 'vou' })

    expect(screen.getByRole('link', { name: 'Editar' }).getAttribute('href')).toBe(`${rotaDoJogo}/editar`)
    clicar('Cancelar jogo')
    expect(pedidos.some((pedido) => pedido.url.endsWith('/cancelar'))).toBe(false)
    clicar('Sim, cancelar')

    expect((await screen.findByRole('alert')).textContent).toContain('O jogo já foi cancelado.')
  })

  it('no dia do jogo mostra "Começa em" e ainda deixa responder', async () => {
    congelarRelogio('2026-12-20T06:50:00-03:00')
    abrirJogo(jogo)

    expect(await screen.findByText('Começa em 2 h 10 min')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Vou' })).toBeDefined()
  })

  it('com o jogo em andamento mostra AO VIVO, o cronômetro e a barra, sem os botões de presença', async () => {
    congelarRelogio('2026-12-20T10:35:30-03:00')
    abrirJogo({ ...avulsoSolto, souOrganizador: true })

    const relogio = await screen.findByRole('timer', { name: 'Tempo de jogo' })
    expect(relogio.textContent).toContain('AO VIVO')
    expect(relogio.textContent).toContain('95:30')
    expect(relogio.textContent).toContain('faltam 25 min · fim às 11:00')
    expect(screen.getByRole('progressbar', { name: 'Andamento do jogo' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Vou' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cancelar jogo' })).toBeNull()
    expect(screen.queryByText('PDA-7K3Q')).toBeNull()
  })

  it('depois do fim mostra Encerrado', async () => {
    congelarRelogio('2026-12-20T11:00:00-03:00')
    abrirJogo(jogo)

    expect(await screen.findByText('Encerrado')).toBeDefined()
    expect(screen.getByText('Terminou às 11:00')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Vou' })).toBeNull()
  })

  it('jogo cancelado mostra o aviso e nenhum botão', async () => {
    abrirJogo({ ...jogo, souOrganizador: true, situacao: 'cancelado' })

    expect(await screen.findByText('Jogo cancelado')).toBeDefined()
    expect(within(screen.getByRole('main')).queryByRole('button')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Editar' })).toBeNull()
  })

  it('no avulso solto, o organizador compartilha o link e gera um código novo', async () => {
    const copiar = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText: copiar } })
    const pedidos = abrirJogo(avulsoSolto, { [`POST ${rotaDoJogo}/convite`]: { status: 200, corpo: { codigo: 'NOV-0001' } } })

    expect(await screen.findByText('PDA-7K3Q')).toBeDefined()
    expect(screen.getByText(/o link anterior deixa de valer/)).toBeDefined()
    clicar('Compartilhar link de convite')
    await waitFor(() => expect(copiar).toHaveBeenCalledWith(`${window.location.origin}/convite/PDA-7K3Q`))
    expect(await screen.findByRole('button', { name: 'Link copiado!' })).toBeDefined()

    clicar('Gerar código novo')
    expect(await screen.findByText('Código novo gerado')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/convite'))).toBe(true)
  })

  it('404 avisa que o jogo não existe ou que você não participa dele', async () => {
    logar()
    simularApi({ ...perfil, [`GET ${rotaDoJogo}`]: { status: 404 } })
    abrir(rotaDoJogo)

    expect((await screen.findByRole('alert')).textContent).toContain('Jogo não encontrado ou você não participa dele.')
  })
})

const previa = {
  codigo: 'PDA-7K3Q',
  tipo: 'mensal',
  id: jogo.mensalId,
  nome: 'Pelada de Domingo',
  local: 'Final 614',
  organizador: 'Ana',
  diaDaSemana: 'domingo',
  horarioInicio: '09:00',
  inicio: null,
  participantes: 12,
  jaParticipo: false,
}

describe('convite', () => {
  it('mostra a prévia e, ao entrar, leva ao mensal', async () => {
    logar()
    localStorage.setItem('futmoleque.convite', 'PDA-7K3Q')
    const pedidos = simularApi({
      ...perfil,
      'GET /convites/PDA-7K3Q': { status: 200, corpo: previa },
      'POST /convites/PDA-7K3Q/entrar': { status: 200, corpo: { tipo: 'mensal', id: jogo.mensalId } },
      [`GET /mensais/${jogo.mensalId}`]: { status: 501 },
    })
    abrir('/convite/PDA-7K3Q')

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo' })).toBeDefined()
    expect(screen.getByText('Todo domingo · 09:00')).toBeDefined()
    expect(screen.getByText('Organizador: Ana')).toBeDefined()
    expect(screen.getByText('12 participantes')).toBeDefined()
    expect(localStorage.getItem('futmoleque.convite')).toBeNull()

    clicar('Entrar no mensal')

    expect(await screen.findByText('Você entrou')).toBeDefined()
    expect(pedidos.some((pedido) => pedido.method === 'POST' && pedido.url.endsWith('/convites/PDA-7K3Q/entrar'))).toBe(true)
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Entrar no mensal' })).toBeNull())
  })

  it('avulso em que já participo mostra a data e o botão Abrir', async () => {
    logar()
    const avulso = { ...previa, tipo: 'avulso', id: jogo.id, diaDaSemana: null, horarioInicio: null, inicio: '2026-12-26T19:30:00-03:00', jaParticipo: true }
    simularApi({ ...perfil, 'GET /convites/PDA-7K3Q': { status: 200, corpo: avulso } })
    abrir('/convite/PDA-7K3Q')

    expect(await screen.findByText('Sábado, 26/12 · 19:30')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Abrir' }).getAttribute('href')).toBe(`/jogos/${jogo.id}`)
  })

  it('código que não existe mostra o aviso', async () => {
    logar()
    simularApi({ ...perfil, 'GET /convites/XXX-0000': { status: 404 } })
    abrir('/convite/XXX-0000')

    expect((await screen.findByRole('alert')).textContent).toContain('Convite inválido ou trocado pelo organizador')
  })

  it('sem sessão, vai ao login e guarda o convite para depois do cadastro', async () => {
    simularApi({})
    abrir('/convite/PDA-7K3Q')

    expect(await screen.findByRole('heading', { name: 'Entrar' })).toBeDefined()
    expect(localStorage.getItem('futmoleque.convite')).toBe('PDA-7K3Q')
  })

  it('o início logado leva ao convite guardado', async () => {
    logar()
    localStorage.setItem('futmoleque.convite', 'PDA-7K3Q')
    simularApi({ ...perfil, 'GET /convites/PDA-7K3Q': { status: 200, corpo: previa } })
    abrir('/')

    expect(await screen.findByRole('button', { name: 'Entrar no mensal' })).toBeDefined()
    expect(localStorage.getItem('futmoleque.convite')).toBeNull()
  })
})

describe('detalhes do jogo', () => {
  it('monta o formato e a ficha só com o que foi preenchido', () => {
    expect(formatoDoJogo(dadosDoJogo as never)).toBe('6x6 · Society')
    const semExtras = { ...dadosDoJogo, precoAvulso: null, intensidade: null }
    expect(fichaDoJogo(semExtras as never).map(([rotulo]) => rotulo)).toEqual(['Formato', 'Duração', 'Vagas'])
  })
})
