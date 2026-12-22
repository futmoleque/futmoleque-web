import type { DadosDoJogo, Jogo, JogoResumo, Mensal } from './api.ts'
import { emReais, formatoDoJogo, quandoDoJogo, separarJogadores } from './detalhes.ts'

/**
 * Dados da imagem de divulgação da pelada (formato story, ver desenhoDaDivulgacao.ts) e os textos que vão junto.
 * Tudo aqui é puro: o desenho só lê o que sai daqui.
 */

/** Tamanho da imagem: formato story. */
export const LARGURA = 1080
export const ALTURA = 1920

export type Pilula = { rotulo: string; valor: string }

export type Divulgacao = {
  /** "Mensal · Pelada de Sábado", "Avulso · Pelada de Sábado" (jogo extra do mensal) ou "Avulso". */
  selo: string
  nome: string
  /** "Sábado, 26/12 · 08:30 às 10:30" */
  quando: string
  local: string
  /** Formato, Duração, Vagas e Preço avulso, só com o que foi preenchido. */
  pilulas: Pilula[]
  /** O que o texto junto da imagem chama para fazer: confirmar presença ou, com o jogo encerrado, ver como foi. */
  chamada: string
}

type JogoParaDivulgar = Pick<Jogo, 'tipo' | 'nomeDoMensal' | 'inicio' | 'fim' | 'situacao'> & {
  dados: Pick<DadosDoJogo, 'nome' | 'local' | 'jogadoresPorLado' | 'piso' | 'vagas' | 'precoAvulso'>
}

const MINUTO = 60_000

/** Os inteiros e o preço do contrato chegam como número ou texto; vazio vira null. */
const numero = (valor: number | string | null) => (valor === null || valor === '' ? null : Number(valor))

/** 120 vira "2 h", 90 vira "1 h 30", 45 vira "45 min". */
export function duracaoCurta(minutos: number) {
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  if (horas === 0) return `${resto} min`
  return resto === 0 ? `${horas} h` : `${horas} h ${String(resto).padStart(2, '0')}`
}

export function seloDaDivulgacao({ tipo, nomeDoMensal }: Pick<Jogo, 'tipo' | 'nomeDoMensal'>) {
  const rotulo = tipo === 'mensal' ? 'Mensal' : 'Avulso'
  return nomeDoMensal ? `${rotulo} · ${nomeDoMensal}` : rotulo
}

/** A divulgação de um jogo (a duração vem do início e do fim, como o horário). */
export function divulgacaoDoJogo(jogo: JogoParaDivulgar): Divulgacao {
  const { dados } = jogo
  const minutos = Math.round((Date.parse(jogo.fim) - Date.parse(jogo.inicio)) / MINUTO)
  const vagas = numero(dados.vagas)
  const preco = numero(dados.precoAvulso)
  const pilulas: (Pilula | null)[] = [
    { rotulo: 'Formato', valor: formatoDoJogo(dados, '×') },
    { rotulo: 'Duração', valor: minutos > 0 ? duracaoCurta(minutos) : '' },
    { rotulo: 'Vagas', valor: vagas ? String(vagas) : '' },
    preco === null ? null : { rotulo: 'Preço avulso', valor: emReais(preco) },
  ]
  return {
    selo: seloDaDivulgacao(jogo),
    nome: dados.nome,
    quando: quandoDoJogo(jogo),
    local: dados.local,
    pilulas: pilulas.filter((pilula): pilula is Pilula => Boolean(pilula?.valor)),
    chamada: jogo.situacao === 'finalizado' ? 'Veja como foi no FutMoleque' : 'Confirme sua presença no FutMoleque',
  }
}

/** A divulgação do próximo jogo da página do mensal: o resumo do jogo com o formato e os preços do mensal. */
export function divulgacaoDoProximoJogo(mensal: Mensal, jogo: JogoResumo): Divulgacao {
  const { jogadoresPorLado, piso, precoAvulso } = mensal
  return divulgacaoDoJogo({
    tipo: jogo.tipo,
    nomeDoMensal: mensal.nome,
    inicio: jogo.inicio,
    fim: jogo.fim,
    situacao: jogo.situacao,
    dados: { nome: jogo.nome, local: jogo.local, jogadoresPorLado, piso, vagas: jogo.vagas, precoAvulso },
  })
}

/** Link da página do jogo, para quem recebe a imagem confirmar a presença. */
export const linkDoJogo = (id: string, origem = window.location.origin) => `${origem}/jogos/${id}`

/** Nome do PNG: "pelada-de-sabado-26-12.png". */
export function nomeDoArquivo(divulgacao: Pick<Divulgacao, 'nome' | 'quando'>) {
  const dia = /(\d{2})\/(\d{2})/.exec(divulgacao.quando)
  const base = [divulgacao.nome, dia && `${dia[1]}-${dia[2]}`].filter(Boolean).join(' ')
  const slug = base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return `${slug || 'pelada'}.png`
}

/** Texto que vai junto com a imagem. */
export function textoDaDivulgacao(divulgacao: Divulgacao, link: string) {
  return [`⚽ ${divulgacao.nome}`, divulgacao.quando, divulgacao.local, '', `${divulgacao.chamada}: ${link}`].join('\n')
}

/** Lista para o grupo da pelada: confirmados numerados e, se tiver, a espera na ordem. */
export function textoDaLista(jogo: Pick<Jogo, 'inicio' | 'fim' | 'dados' | 'jogadores'>, link: string) {
  const { confirmados, espera } = separarJogadores(jogo.jogadores)
  const numerar = (nomes: { nome: string }[]) => nomes.map(({ nome }, i) => `${i + 1}. ${nome}`)
  const vagas = numero(jogo.dados.vagas)
  const linhas = [
    `⚽ ${jogo.dados.nome}`,
    quandoDoJogo(jogo),
    jogo.dados.local,
    '',
    `Confirmados (${confirmados.length}${vagas ? `/${vagas}` : ''})`,
    ...(confirmados.length ? numerar(confirmados) : ['Ninguém confirmou ainda.']),
  ]
  if (espera.length) linhas.push('', `Na espera (${espera.length})`, ...numerar(espera))
  linhas.push('', link)
  return linhas.join('\n')
}

/** Mede a largura do texto num tamanho de fonte (no desenho, o measureText do canvas). */
export type Medir = (texto: string, tamanho: number) => number

/** Corta o texto e põe "…" até caber. */
export function cortarComReticencias(texto: string, cabe: (texto: string) => boolean) {
  if (cabe(texto)) return texto
  let corte = texto
  while (corte && !cabe(`${corte}…`)) corte = corte.slice(0, -1)
  return `${corte.trimEnd()}…`
}

/** Quebra por palavras, sem passar da largura (uma palavra maior que a largura fica sozinha na linha). */
function quebrar(texto: string, cabe: (linha: string) => boolean) {
  const linhas: string[] = []
  for (const palavra of texto.split(/\s+/).filter(Boolean)) {
    const atual = linhas.at(-1)
    if (atual !== undefined && cabe(`${atual} ${palavra}`)) linhas[linhas.length - 1] = `${atual} ${palavra}`
    else linhas.push(palavra)
  }
  return linhas
}

export type OpcoesDoTitulo = { largura: number; maior: number; menor: number; passo?: number; maximoDeLinhas?: number }

/**
 * O nome do jogo em até 2 linhas: começa no maior tamanho e reduz até caber.
 * Se nem no menor couber, fica no menor com a última linha cortada com "…".
 */
export function quebrarTitulo(texto: string, medir: Medir, { largura, maior, menor, passo = 4, maximoDeLinhas = 2 }: OpcoesDoTitulo) {
  for (let tamanho = maior; tamanho >= menor; tamanho -= passo) {
    const cabe = (linha: string) => medir(linha, tamanho) <= largura
    const linhas = quebrar(texto, cabe)
    if (linhas.length <= maximoDeLinhas && linhas.every(cabe)) return { tamanho, linhas }
  }
  const cabe = (linha: string) => medir(linha, menor) <= largura
  const linhas = quebrar(texto, cabe)
  const primeiras = linhas.slice(0, maximoDeLinhas - 1).map((linha) => cortarComReticencias(linha, cabe))
  const ultima = cortarComReticencias(linhas.slice(maximoDeLinhas - 1).join(' '), cabe)
  return { tamanho: menor, linhas: [...primeiras, ultima] }
}
