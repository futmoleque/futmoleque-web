import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir, clicar, preencher, simularApi } from '../testes/apoio.tsx'
import { dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { camposDe, camposVazios, proximaData, textoDoMensal, validarJogo, vagasSugeridas } from './campos.ts'

const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
const id = jogoDoMensal.mensalId
const daquiAUmaSemana = new Date(Date.now() + 7 * 86_400_000)
const doisDigitos = (n: number) => String(n).padStart(2, '0')
const dataFutura = {
  texto: `${doisDigitos(daquiAUmaSemana.getDate())}/${doisDigitos(daquiAUmaSemana.getMonth() + 1)}/${daquiAUmaSemana.getFullYear()}`,
  iso: `${daquiAUmaSemana.getFullYear()}-${doisDigitos(daquiAUmaSemana.getMonth() + 1)}-${doisDigitos(daquiAUmaSemana.getDate())}`,
}

const mensal = {
  id,
  jogo: { ...dadosDoJogo, data: dataFutura.iso },
  precoMensal: 80,
  diaDaSemana: 'domingo',
  fuso: 'America/Sao_Paulo',
  organizador: 'Ana',
  meuPapel: 'organizador',
  mensalistas: 12,
  codigoConvite: 'PDA-7K3Q',
  proximosJogos: [jogoDoMensal, { ...jogoDoMensal, id: 'aaaaaaaa-0000-0000-0000-000000000009', inicio: '2026-12-27T09:00:00-03:00', fim: '2026-12-27T11:00:00-03:00' }],
}

describe('criar mensal', () => {
  it('passo 1: Avançar cria o mensal e segue para os detalhes', async () => {
    logar()
    const pedidos = simularApi({ ...perfil, 'POST /mensais': { status: 201, corpo: mensal }, [`GET /mensais/${id}`]: { status: 200, corpo: mensal } })
    abrir('/mensais/novo')

    expect(await screen.findByRole('heading', { name: 'Informações gerais' })).toBeDefined()
    preencher('Nome do jogo', 'Pelada de Domingo')
    preencher(/^Local/, 'Final 614')
    preencher(/^Dia/, dataFutura.texto)
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Detalhes' })).toBeDefined()
    const criacao = pedidos.find((pedido) => pedido.method === 'POST')!
    expect(await criacao.json()).toEqual({
      jogo: {
        nome: 'Pelada de Domingo',
        local: 'Final 614',
        data: dataFutura.iso,
        horarioInicio: '20:00',
        duracaoMinutos: 60,
        jogadoresPorLado: 6,
        piso: 'society',
        genero: 'masculino',
        vagas: 14,
        precoAvulso: null,
        intensidade: null,
        idadeMinima: null,
        idadeMaxima: null,
      },
      precoMensal: null,
    })
  })

  it('não envia com campos inválidos e mostra o erro no campo', async () => {
    logar()
    const pedidos = simularApi(perfil)
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pe')
    clicar('Avançar')

    expect(screen.getByText('O nome precisa ter de 3 a 60 caracteres.')).toBeDefined()
    expect(screen.getByText('Escolha o dia.')).toBeDefined()
    expect(pedidos.filter((pedido) => pedido.method === 'POST')).toHaveLength(0)
  })

  it('mostra no campo o erro de validação que a API devolve', async () => {
    logar()
    simularApi({ ...perfil, 'POST /mensais': { status: 400, corpo: { status: 400, errors: { 'Jogo.Local': ['O local precisa ter de 2 a 80 caracteres.'] } } } })
    abrir('/mensais/novo')

    await screen.findByRole('heading', { name: 'Informações gerais' })
    preencher('Nome do jogo', 'Pelada de Domingo')
    preencher(/^Local/, 'Final 614')
    preencher(/^Dia/, dataFutura.texto)
    clicar('Avançar')

    expect((await screen.findByText('O local precisa ter de 2 a 80 caracteres.')).id).toBe('local-erro')
  })

  it('passo 2: salva preços e intensidade e vai ao convite com o link', async () => {
    logar()
    const pedidos = simularApi({
      ...perfil,
      [`GET /mensais/${id}`]: { status: 200, corpo: mensal },
      [`PUT /mensais/${id}`]: { status: 200, corpo: mensal },
      [`GET /mensais/${id}/membros`]: { status: 200, corpo: [{ id: perfilCompleto.id, nome: 'Ana', posicao: 'MEI', papel: 'organizador' }] },
    })
    abrir(`/mensais/${id}/detalhes`)

    await screen.findByRole('heading', { name: 'Detalhes' })
    preencher(/^Preço avulso/, '25,50')
    fireEvent.click(screen.getByRole('radio', { name: 'Disputado' }))
    clicar('Avançar')

    expect(await screen.findByRole('heading', { name: 'Convide seus mensalistas' })).toBeDefined()
    const corpo = await pedidos.find((pedido) => pedido.method === 'PUT')!.json()
    expect(corpo.jogo).toMatchObject({ precoAvulso: 25.5, intensidade: 'disputado' })
    expect(corpo.precoMensal).toBe(80)
    expect(screen.getByText('PDA-7K3Q')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Compartilhar link de convite' })).toBeDefined()
    expect(await screen.findByText('Organizador')).toBeDefined()
    expect(screen.getByRole('link', { name: 'Concluir' }).getAttribute('href')).toBe(`/mensais/${id}`)
  })
})

describe('página do mensal', () => {
  it('mostra o mensal, o próximo jogo e marca presença', async () => {
    logar()
    const pedidos = simularApi({
      ...perfil,
      [`GET /mensais/${id}`]: { status: 200, corpo: mensal },
      [`PUT /jogos/${jogoDoMensal.id}/presenca`]: { status: 200, corpo: {} },
    })
    abrir(`/mensais/${id}`)

    expect(await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })).toBeDefined()
    expect(screen.getByText('Organizador:').textContent).toBe('Organizador: Ana')
    expect(screen.getByRole('link', { name: 'Editar' }).getAttribute('href')).toBe(`/mensais/${id}/editar`)
    expect(screen.getByRole('heading', { name: 'Próximo jogo · 14 confirmados' })).toBeDefined()
    expect(screen.getByRole('link', { name: '+ Novo avulso do mensal' }).getAttribute('href')).toBe(`/avulsos/novo?mensal=${id}`)
    expect(screen.getByText('Ranking após o 1º jogo finalizado.')).toBeDefined()

    fireEvent.click(within(screen.getByRole('group', { name: 'Sua presença' })).getByRole('button', { name: 'Não vou' }))
    await waitFor(() => expect(pedidos.some((pedido) => pedido.method === 'PUT')).toBe(true))
    expect(await pedidos.find((pedido) => pedido.method === 'PUT')!.json()).toEqual({ resposta: 'naoVou' })
  })

  it('quem não é do mensal vê que ele não foi encontrado', async () => {
    logar()
    simularApi({ ...perfil, [`GET /mensais/${id}`]: { status: 404 } })
    abrir(`/mensais/${id}`)

    expect(await screen.findByRole('heading', { name: 'Mensal não encontrado' })).toBeDefined()
  })
})

describe('regras do formulário do jogo', () => {
  it('sugere as vagas e escreve o dia do mensal', () => {
    expect(vagasSugeridas(6)).toBe(14)
    expect(vagasSugeridas(11)).toBe(24)
    expect(textoDoMensal('2026-12-20')).toBe('Todo domingo, a partir de 20/12/2026')
  })

  it('recusa data passada, vagas fora da faixa e preço inválido', () => {
    const agora = new Date(2026, 11, 19)
    const resultado = validarJogo({ ...camposVazios(), nome: 'Pelada', local: 'Final 614', data: '2026-12-18', vagas: '61', precoAvulso: 'abc' }, agora)
    expect(resultado.ok).toBe(false)
    if (!resultado.ok) expect(Object.keys(resultado.erros).sort()).toEqual(['data', 'precoAvulso', 'vagas'])
  })

  it('leva a faixa de idade só quando ela foi mexida', () => {
    const agora = new Date(2026, 11, 19)
    const resultado = validarJogo({ ...camposVazios(), nome: 'Pelada', local: 'Final 614', data: '2026-12-20', idadeMinima: 18 }, agora)
    expect(resultado.ok && [resultado.dados.idadeMinima, resultado.dados.idadeMaxima]).toEqual([18, 60])
  })

  it('mensal antigo vem com a próxima data do mesmo dia da semana', () => {
    expect(camposDe({ ...dadosDoJogo, data: '2020-01-05' } as never).data).toBe(proximaData('domingo'))
  })
})
