import { describe, expect, it } from 'vitest'
import { jogoDoMensal } from '../testes/jogos.ts'
import type { JogadorNoJogo, Jogo, Mensal } from './api.ts'
import {
  cortarComReticencias,
  divulgacaoDoJogo,
  divulgacaoDoProximoJogo,
  duracaoCurta,
  nomeDoArquivo,
  quebrarTitulo,
  textoDaDivulgacao,
  textoDaLista,
  type Medir,
} from './divulgacao.ts'

const LINK = 'https://futmoleque.pages.dev/jogos/aaaa'

const mensal = {
  tipo: 'mensal',
  situacao: 'agendado',
  nomeDoMensal: 'Pelada de Sábado',
  inicio: '2026-12-26T08:30:00-03:00',
  fim: '2026-12-26T10:30:00-03:00',
  dados: { nome: 'Pelada de Sábado', local: 'Arena Final 614', jogadoresPorLado: 6, piso: 'society', vagas: 14, precoAvulso: 25 },
} as const

const avulsoSolto = {
  ...mensal,
  tipo: 'avulso',
  nomeDoMensal: null,
  fim: '2026-12-26T10:00:00-03:00',
  dados: { ...mensal.dados, nome: 'Racha', jogadoresPorLado: '5', piso: 'salao', vagas: '10', precoAvulso: null },
} as const

/** Medida falsa: cada letra tem 0,6 do tamanho da fonte. */
const medir: Medir = (texto, tamanho) => texto.length * tamanho * 0.6

describe('dados da imagem de divulgação', () => {
  it('mensal: selo com o nome do mensal, quando e as 4 pílulas', () => {
    const divulgacao = divulgacaoDoJogo(mensal)

    expect(divulgacao).toMatchObject({ selo: 'Mensal · Pelada de Sábado', nome: 'Pelada de Sábado', quando: 'Sábado, 26/12 · 08:30 às 10:30', local: 'Arena Final 614' })
    expect(divulgacao.pilulas.map(({ rotulo, valor }) => `${rotulo}: ${valor.replace(/\s/g, ' ')}`)).toEqual([
      'Formato: 6×6 · Society',
      'Duração: 2 h',
      'Vagas: 14',
      'Preço avulso: R$ 25,00',
    ])
  })

  it('avulso solto sem preço: selo "Avulso" e só 3 pílulas (números como texto também valem)', () => {
    const divulgacao = divulgacaoDoJogo(avulsoSolto)

    expect(divulgacao.selo).toBe('Avulso')
    expect(divulgacao.pilulas).toEqual([
      { rotulo: 'Formato', valor: '5×5 · Salão' },
      { rotulo: 'Duração', valor: '1 h 30' },
      { rotulo: 'Vagas', valor: '10' },
    ])
  })

  it('avulso de um mensal leva o nome do mensal no selo', () => {
    expect(divulgacaoDoJogo({ ...avulsoSolto, nomeDoMensal: 'Pelada de Sábado' }).selo).toBe('Avulso · Pelada de Sábado')
  })

  it('próximo jogo do mensal: formato e preço vêm do mensal', () => {
    const doMensal = { nome: 'Pelada de Domingo', jogadoresPorLado: 7, piso: 'grama', precoAvulso: 30 } as unknown as Mensal
    const divulgacao = divulgacaoDoProximoJogo(doMensal, jogoDoMensal as never)

    expect(divulgacao.selo).toBe('Mensal · Pelada de Domingo')
    expect(divulgacao.quando).toBe('Domingo, 20/12 · 09:00 às 11:00')
    expect(divulgacao.local).toBe('Final 614')
    expect(divulgacao.pilulas.map((pilula) => pilula.valor.replace(/\s/g, ' '))).toEqual(['7×7 · Grama', '2 h', '14', 'R$ 30,00'])
  })

  it('duração curta', () => {
    expect([45, 60, 90, 120, 150].map(duracaoCurta)).toEqual(['45 min', '1 h', '1 h 30', '2 h', '2 h 30'])
  })

  it('nome do arquivo sem acento, com o dia', () => {
    expect(nomeDoArquivo(divulgacaoDoJogo(mensal))).toBe('pelada-de-sabado-26-12.png')
  })

  it('texto que vai com a imagem tem o jogo e o link', () => {
    expect(textoDaDivulgacao(divulgacaoDoJogo(mensal), LINK)).toBe(
      ['⚽ Pelada de Sábado', 'Sábado, 26/12 · 08:30 às 10:30', 'Arena Final 614', '', `Confirme sua presença no FutMoleque: ${LINK}`].join('\n'),
    )
  })

  it('com o jogo encerrado, o texto não pede para confirmar presença', () => {
    const texto = textoDaDivulgacao(divulgacaoDoJogo({ ...mensal, situacao: 'finalizado' }), LINK)
    expect(texto).toContain(`Veja como foi no FutMoleque: ${LINK}`)
    expect(texto).not.toContain('Confirme')
  })
})

describe('texto da lista de jogadores', () => {
  const jogador = (nome: string, resposta: JogadorNoJogo['resposta'], posicaoNaEspera: number | null = null): JogadorNoJogo => ({ id: nome, nome, nomeCompleto: nome, fotoAtualizadaEm: null, posicao: null, origem: 'mensalista', resposta, posicaoNaEspera, administrador: false, semConta: false, time: null })
  const jogo = {
    inicio: mensal.inicio,
    fim: mensal.fim,
    dados: mensal.dados,
    jogadores: [jogador('Ana', 'vou'), jogador('Caio', 'vou', 2), jogador('Bruno', 'vou'), jogador('Duda', 'vou', 1), jogador('Edu', 'naoVou'), jogador('Fábio', 'pendente')],
  } as unknown as Jogo

  it('confirmados numerados e a espera na ordem; quem não vai fica de fora', () => {
    expect(textoDaLista(jogo, LINK)).toBe(
      [
        '⚽ Pelada de Sábado',
        'Sábado, 26/12 · 08:30 às 10:30',
        'Arena Final 614',
        '',
        'Confirmados (2/14)',
        '1. Ana',
        '2. Bruno',
        '',
        'Na espera (2)',
        '1. Duda',
        '2. Caio',
        '',
        LINK,
      ].join('\n'),
    )
  })

  it('sem espera e sem confirmados', () => {
    const texto = textoDaLista({ ...jogo, jogadores: [jogador('Edu', 'naoVou')] }, LINK)

    expect(texto).toContain('Confirmados (0/14)\nNinguém confirmou ainda.')
    expect(texto).not.toContain('Na espera')
  })
})

describe('nome do jogo em até 2 linhas', () => {
  const opcoes = { largura: 600, maior: 100, menor: 60 }

  it('nome curto: uma linha no maior tamanho', () => {
    expect(quebrarTitulo('RACHA', medir, opcoes)).toEqual({ tamanho: 100, linhas: ['RACHA'] })
  })

  it('nome médio: quebra em 2 linhas e reduz a fonte até caber', () => {
    const { tamanho, linhas } = quebrarTitulo('PELADA DE SÁBADO DOS AMIGOS', medir, opcoes)

    expect(linhas).toHaveLength(2)
    expect(tamanho).toBeLessThan(100)
    expect(linhas.every((linha) => medir(linha, tamanho) <= 600)).toBe(true)
    expect(linhas.join(' ')).toBe('PELADA DE SÁBADO DOS AMIGOS')
  })

  it('nome que não cabe nem no menor: corta a 2ª linha com reticências', () => {
    const { tamanho, linhas } = quebrarTitulo('RACHA DE FIM DE ANO DA TURMA DO ESCRITÓRIO DO CENTRO', medir, opcoes)

    expect(tamanho).toBe(60)
    expect(linhas).toHaveLength(2)
    expect(linhas[1].endsWith('…')).toBe(true)
    expect(linhas.every((linha) => medir(linha, 60) <= 600)).toBe(true)
  })

  it('reticências só quando não cabe', () => {
    const cabe = (texto: string) => texto.length <= 6
    expect(cortarComReticencias('Arena', cabe)).toBe('Arena')
    expect(cortarComReticencias('Arena Norte', cabe)).toBe('Arena…')
  })
})
