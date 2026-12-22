import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { abrir, simularApi } from '../testes/apoio.tsx'
import { registrar, type Historico } from './historico.ts'
import { tituloDaTela, voltaDe } from './telas.ts'

describe('para onde o Voltar leva', () => {
  it.each([
    ['do jogo aberto pelo mensal, ao mensal', '/jogos/1', ['/', '/mensais/9'], { passos: -1 }],
    ['do jogo aberto pela home, à home', '/jogos/1', ['/'], { passos: -1 }],
    ['depois de editar, pula os formulários e a própria tela', '/jogos/1', ['/mensais/9', '/jogos/1', '/jogos/1/editar', '/jogos/1/detalhes'], { passos: -4 }],
    ['depois de criar, pula os passos da criação', '/mensais/9', ['/jogos', '/mensais/novo', '/mensais/9/detalhes', '/mensais/9/convite'], { passos: -4 }],
    ['depois do login, não volta para ele', '/perfil', ['/entrar'], { caminho: '/' }],
    ['no login depois de sair, não volta para a tela protegida', '/entrar', ['/', '/perfil'], { passos: -2 }],
    ['jogo aberto por link, às próximas peladas', '/jogos/1', [], { caminho: '/jogos' }],
    ['mensal aberto por link, ao início', '/mensais/9', [], { caminho: '/' }],
    ['editar aberto direto, à tela do item', '/jogos/1/editar', [], { caminho: '/jogos/1' }],
    ['no passo 2, sempre ao passo 1', '/mensais/9/detalhes', ['/', '/mensais/novo'], { caminho: '/mensais/9/editar' }],
    ['dos destaques abertos pelo jogo, ao jogo', '/jogos/1/resultados/destaques', ['/', '/jogos/1', '/jogos/1/resultados'], { passos: -2 }],
    ['do resultado aberto pela home, ao jogo, e não à home', '/jogos/1/resultados/ranking', ['/', '/jogos/1/resultados'], { caminho: '/jogos/1' }],
    ['do jogo depois dos resultados, pula os resultados', '/jogos/1', ['/', '/jogos/1/resultados', '/jogos/1/resultados/ranking'], { passos: -3 }],
    ['do ranking do ano, ao mensal', '/mensais/9/ranking', [], { caminho: '/mensais/9' }],
    ['no cadastro, ao passo anterior', '/cadastro/posicoes', ['/perfil'], { caminho: '/cadastro/pe' }],
  ])('%s', (_, caminho, anteriores, volta) => {
    expect(voltaDe(caminho, anteriores)).toEqual(volta)
  })

  it('não confunde /mensais/novo com a página de um mensal', () => {
    expect(tituloDaTela('/mensais/novo')).toBe('Novo mensal')
    expect(tituloDaTela('/mensais/9')).toBe('Mensal')
  })
})

describe('histórico das telas', () => {
  const entrada = (chave: string) => ({ chave, caminho: `/${chave}` })
  const vazio: Historico = { entradas: [], atual: -1 }
  const abc = ['a', 'b', 'c'].reduce((historico, chave) => registrar(historico, 'PUSH', entrada(chave)), vazio)

  it('avança, volta e descarta o caminho abandonado', () => {
    const voltou = registrar(abc, 'POP', entrada('a'))
    expect(voltou.atual).toBe(0)
    expect(registrar(voltou, 'PUSH', entrada('d')).entradas.map(({ chave }) => chave)).toEqual(['a', 'd'])
  })

  it('troca a tela no replace, não duplica ao repetir e recomeça numa tela desconhecida', () => {
    expect(registrar(abc, 'REPLACE', entrada('d')).entradas.map(({ chave }) => chave)).toEqual(['a', 'b', 'd'])
    expect(registrar(abc, 'PUSH', entrada('c'))).toEqual(abc)
    expect(registrar(abc, 'POP', entrada('z'))).toEqual({ entradas: [entrada('z')], atual: 0 })
  })
})

describe('botão Voltar', () => {
  const voltar = () => screen.queryByRole('button', { name: 'Voltar para a tela anterior' })

  it('não aparece no início, aparece nas outras telas e volta à anterior', async () => {
    simularApi({})
    abrir('/')
    expect(voltar()).toBeNull()

    fireEvent.click(screen.getAllByRole('link', { name: 'Entrar' })[0])
    expect(await screen.findByRole('button', { name: 'Entrar' })).toBeDefined()
    fireEvent.click(voltar()!)
    expect(voltar()).toBeNull()
  })
})
