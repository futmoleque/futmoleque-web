import { ErroDaApi } from '../api/cliente.ts'
import { POSICOES } from '../cadastro/passos.ts'
import type { Notificacao } from '../componentes/notificacoes.ts'
import type { DadosDoJogo, JogadorNoJogo, Jogo } from './api.ts'
import { GENEROS as OPCOES_DE_GENERO, INTENSIDADES as OPCOES_DE_INTENSIDADE, PISOS as OPCOES_DE_PISO } from './campos.ts'
import { dataEHora, partesDe, rotuloDaDuracao } from './formato.ts'

/** Rótulos das opções do formulário (campos.ts), por valor. */
const porValor = (lista: { valor: string; rotulo: string }[]) => Object.fromEntries(lista.map(({ valor, rotulo }) => [valor, rotulo])) as Record<string, string>
const PISOS = porValor(OPCOES_DE_PISO)
const GENEROS = porValor(OPCOES_DE_GENERO)
const INTENSIDADES = porValor(OPCOES_DE_INTENSIDADE)

/** Os inteiros do contrato chegam como número (ou texto, pelo formato do OpenAPI); vazio vira null. */
const numero = (valor: number | string | null) => (valor === null || valor === '' ? null : Number(valor))

/** "Sábado, 21/12 · 09:00 às 11:00" */
export const quandoDoJogo = (jogo: Pick<Jogo, 'inicio' | 'fim'>) => `${dataEHora(jogo.inicio)} às ${partesDe(jogo.fim).hora}`

/** "6x6 · Society · Masculino" */
export function formatoDoJogo(dados: DadosDoJogo) {
  const porLado = numero(dados.jogadoresPorLado)
  return [porLado && `${porLado}x${porLado}`, dados.piso && PISOS[dados.piso], dados.genero && GENEROS[dados.genero]].filter(Boolean).join(' · ')
}

/** 25 vira "R$ 25,00". */
export const emReais = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/** "18 a 45 anos", "A partir de 18 anos", "Até 45 anos"; 60 quer dizer 60 ou mais. */
export function faixaDeIdade(minima: number | null, maxima: number | null) {
  const idade = (valor: number) => (valor >= 60 ? '60+' : String(valor))
  if (minima !== null && maxima !== null) return `${idade(minima)} a ${idade(maxima)} anos`
  if (minima !== null) return `A partir de ${idade(minima)} anos`
  if (maxima !== null) return `Até ${idade(maxima)} anos`
  return null
}

/** Ficha do jogo (rótulo e valor), só com o que foi preenchido. */
export function fichaDoJogo(dados: DadosDoJogo): [string, string][] {
  const duracao = numero(dados.duracaoMinutos)
  const vagas = numero(dados.vagas)
  const preco = numero(dados.precoAvulso)
  const idade = faixaDeIdade(numero(dados.idadeMinima), numero(dados.idadeMaxima))
  const linhas: [string, string | null][] = [
    ['Formato', formatoDoJogo(dados) || null],
    ['Duração', duracao ? rotuloDaDuracao(duracao) : null],
    ['Vagas', vagas ? String(vagas) : null],
    ['Preço avulso', preco === null ? null : emReais(preco)],
    ['Intensidade', dados.intensidade && INTENSIDADES[dados.intensidade]],
    ['Idade', idade],
  ]
  return linhas.filter((linha): linha is [string, string] => Boolean(linha[1]))
}

/** As listas da página do jogo: confirmados, espera (pela ordem), não vão e sem resposta. */
export function separarJogadores(jogadores: JogadorNoJogo[]) {
  const naEspera = (jogador: JogadorNoJogo) => numero(jogador.posicaoNaEspera)
  return {
    confirmados: jogadores.filter((jogador) => jogador.resposta === 'vou' && !naEspera(jogador)),
    espera: jogadores.filter((jogador) => naEspera(jogador)).sort((a, b) => naEspera(a)! - naEspera(b)!),
    naoVao: jogadores.filter((jogador) => jogador.resposta === 'naoVou'),
    semResposta: jogadores.filter((jogador) => jogador.resposta === 'pendente'),
  }
}

export const rotuloDaPosicao = (posicao: JogadorNoJogo['posicao']) => POSICOES.find((item) => item.valor === posicao)?.rotulo ?? 'Sem posição'

export const ORIGENS = {
  organizador: { texto: 'Organizador', tom: 'dourado' },
  mensalista: { texto: 'Mensalista', tom: 'azul' },
  convidado: { texto: 'Convidado', tom: 'escuro' },
} as const

/** Para onde levar depois de entrar por um convite (ou ao abrir um em que já participo). */
export const destinoDoConvite = (tipo: Jogo['tipo'], id: string) => (tipo === 'mensal' ? `/mensais/${id}` : `/jogos/${id}`)

/** Notificação vermelha com a mensagem da API (ex.: 409 "O jogo já começou."). */
export function avisoDeErro(titulo: string, erro: Error): Notificacao {
  const mensagem = erro instanceof ErroDaApi ? erro.message : 'A API está fora do ar. Tente de novo.'
  return { tipo: 'erro', titulo, mensagem }
}
