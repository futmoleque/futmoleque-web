import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { camposVazios } from './campos.ts'
import { cruzaComOMensal } from './conflito.ts'
import type { Mensal } from './api.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const mensalId = jogoDoMensal.mensalId
// Mensal todo domingo, das 08:30 às 10:30 (dadosDoJogo é de domingo, 20/12/2026).
const mensal = {
  id: mensalId,
  ...dadosDoJogo,
  duracaoMinutos: 120,
  precoMensal: null,
  horarios: [{ id: 'dddddddd-0000-0000-0000-000000000001', diaDaSemana: 'domingo', horarioInicio: '08:30' }],
  fuso: 'America/Sao_Paulo',
  organizador: 'Ana',
  meuPapel: 'organizador',
  mensalistas: 3,
  codigoConvite: 'PDA-7K3Q',
  proximoJogo: null,
  ultimosJogos: [],
} as unknown as Mensal

const avulsoSolto = {
  id: 'cccccccc-0000-0000-0000-000000000001',
  mensalId: null,
  nomeDoMensal: null,
  tipo: 'avulso',
  dados: { ...dadosDoJogo, data: '2027-01-09' },
  inicio: '2027-01-09T19:00:00-03:00',
  fim: '2027-01-09T21:00:00-03:00',
  situacao: 'agendado',
  souOrganizador: true,
  codigoConvite: 'AVS-2B9X',
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
  jogadores: [{ id: perfilCompleto.id, nome: 'Ana', posicao: 'MEI', origem: 'organizador', resposta: 'vou', posicaoNaEspera: null }],
}

const campos = (data: string, hora: string, minuto = '00', duracaoMinutos = '60') => ({ ...camposVazios(), data, hora, minuto, duracaoMinutos })

describe('aviso de conflito com o mensal', () => {
  it('cruza no mesmo horário e encostar pode', () => {
    expect(cruzaComOMensal(campos('2027-01-03', '09', '00'), mensal)).toBe(true)
    expect(cruzaComOMensal(campos('2027-01-03', '10', '30'), mensal)).toBe(false)
    expect(cruzaComOMensal(campos('2027-01-03', '07', '30'), mensal)).toBe(false)
    expect(cruzaComOMensal(campos('2027-01-04', '09', '00'), mensal)).toBe(false)
  })

  it('vale para semanas ainda não geradas e libera o jogo cancelado', () => {
    expect(cruzaComOMensal(campos('2027-06-06', '08', '00'), mensal)).toBe(true)
    const comCancelado = { ...mensal, proximoJogo: { ...jogoDoMensal, inicio: '2027-01-03T08:30:00-03:00', situacao: 'cancelado' } } as unknown as Mensal
    expect(cruzaComOMensal(campos('2027-01-03', '09', '00'), comCancelado)).toBe(false)
  })

  it('pega o jogo que passa da meia-noite', () => {
    const daNoite = { ...mensal, horarios: [{ id: 'x', diaDaSemana: 'sabado', horarioInicio: '23:00' }] } as unknown as Mensal
    expect(cruzaComOMensal(campos('2027-01-03', '00', '30'), daNoite)).toBe(true)
    expect(cruzaComOMensal(campos('2027-01-03', '01', '00'), daNoite)).toBe(false)
  })

  it('confere todos os horários do mensal, em qualquer semana', () => {
    const doisNoDomingo = { ...mensal, horarios: [...mensal.horarios, { id: 'y', diaDaSemana: 'domingo', horarioInicio: '18:00' }] } as unknown as Mensal
    expect(cruzaComOMensal(campos('2027-01-03', '18', '30'), doisNoDomingo)).toBe(true)
    expect(cruzaComOMensal(campos('2027-01-03', '12', '00'), doisNoDomingo)).toBe(false)
    expect(cruzaComOMensal(campos('2026-12-13', '09', '00'), mensal)).toBe(true)
  })
})

describe('criar avulso', () => {
  it('aberto pelo mensal, vem com os dados dele e avisa o conflito no campo do dia', async () => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${mensalId}`]: { status: 200, corpo: mensal }, 'GET /mensais': { status: 200, corpo: [] } })
    abrir(`/avulsos/novo?mensal=${mensalId}`)

    expect(await screen.findByRole('heading', { name: 'Informações gerais' })).toBeDefined()
    expect((screen.getByLabelText('Nome do jogo') as HTMLInputElement).value).toBe('Avulso · Pelada de Domingo')
    expect((screen.getByLabelText(/^Local/) as HTMLInputElement).value).toBe('Final 614')
    preencher(/^Dia/, '04/01/2099')

    expect((await screen.findByText('Já existe um jogo deste mensal nesse dia e horário.')).id).toBe('data-erro')
  })

  it('o 409 da API aparece no campo do dia', async () => {
    logar()
    const pedidos = simularApi({
      ...perfil,
      [`GET /mensais/${mensalId}`]: { status: 200, corpo: mensal },
      'GET /mensais': { status: 200, corpo: [] },
      'POST /jogos': { status: 409, corpo: { status: 409, detail: 'Já existe um jogo deste mensal nesse dia e horário.' } },
    })
    abrir(`/avulsos/novo?mensal=${mensalId}`)

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher(/^Dia/, '05/01/2099')
    clicar('Avançar')

    expect((await screen.findByText('Já existe um jogo deste mensal nesse dia e horário.')).id).toBe('data-erro')
    const corpo = await pedidos.find((pedido) => pedido.method === 'POST')!.json()
    expect(corpo.mensalId).toBe(mensalId)
    expect(corpo.jogo).toMatchObject({ data: '2099-01-05', horarioInicio: '08:30', duracaoMinutos: 120 })
  })

  it('solto: cria, salva os detalhes e mostra o link de convite', async () => {
    logar()
    const pedidos = simularApi({
      ...perfil,
      'GET /mensais': { status: 200, corpo: [] },
      'POST /jogos': { status: 201, corpo: avulsoSolto },
      [`GET /jogos/${avulsoSolto.id}`]: { status: 200, corpo: avulsoSolto },
      [`PUT /jogos/${avulsoSolto.id}`]: { status: 200, corpo: avulsoSolto },
    })
    abrir('/avulsos/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    expect(screen.getByLabelText('Nº de vagas')).toBeDefined()
    expect(screen.queryByLabelText('Vagas por jogo')).toBeNull()
    preencher('Nome do jogo', 'Racha de Sábado')
    preencher(/^Local/, 'Arena Norte')
    preencher(/^Dia/, '09/01/2099')
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Detalhes' })).toBeDefined()
    expect(screen.queryByLabelText(/^Preço mensal/)).toBeNull()
    expect((await pedidos.find((pedido) => pedido.method === 'POST')!.json()).mensalId).toBeNull()
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Chame a galera' })).toBeDefined()
    expect(screen.getByText('AVS-2B9X')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Concluir' }).getAttribute('href')).toBe(`/jogos/${avulsoSolto.id}`)
  })
})
