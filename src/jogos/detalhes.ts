import { ErroDaApi } from '../api/cliente.ts'
import { POSICOES } from '../cadastro/passos.ts'
import type { Notificacao } from '../componentes/notificacoes.ts'
import type { DadosDoJogo, JogadorNoJogo, Jogo, Mensal } from './api.ts'
import { INTENSIDADES as OPCOES_DE_INTENSIDADE, PISOS as OPCOES_DE_PISO } from './campos.ts'
import { dataEHora, partesDe, rotuloDaDuracao } from './formato.ts'
import { resumoDosHorarios } from './horarios.ts'

/** Rótulos das opções do formulário (campos.ts), por valor. */
const porValor = (lista: { valor: string; rotulo: string }[]) => Object.fromEntries(lista.map(({ valor, rotulo }) => [valor, rotulo])) as Record<string, string>
const PISOS = porValor(OPCOES_DE_PISO)
const INTENSIDADES = porValor(OPCOES_DE_INTENSIDADE)

/** Os inteiros do contrato chegam como número (ou texto, pelo formato do OpenAPI); vazio vira null. */
const numero = (valor: number | string | null) => (valor === null || valor === '' ? null : Number(valor))

/** "Sábado, 21/12 · 09:00 às 11:00" */
export const quandoDoJogo = (jogo: Pick<Jogo, 'inicio' | 'fim'>) => `${dataEHora(jogo.inicio)} às ${partesDe(jogo.fim).hora}`

/** "6x6 · Society" (na imagem de divulgação, com `vezes` = "×": "6×6 · Society") */
export function formatoDoJogo(dados: Pick<DadosDoJogo, 'jogadoresPorLado' | 'piso'>, vezes = 'x') {
  const porLado = numero(dados.jogadoresPorLado)
  return [porLado && `${porLado}${vezes}${porLado}`, dados.piso && PISOS[dados.piso]].filter(Boolean).join(' · ')
}

/** 25 vira "R$ 25,00". */
export const emReais = (valor: number) => valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

type DadosDaFicha = Pick<DadosDoJogo, 'duracaoMinutos' | 'jogadoresPorLado' | 'piso' | 'precoAvulso' | 'intensidade'>

/** Ficha do jogo (rótulo e valor), só com o que foi preenchido; o preço do mensalista só nos jogos de mensal. */
export function fichaDoJogo({ dados, precoMensal }: { dados: DadosDaFicha } & Pick<Jogo, 'precoMensal'>): [string, string][] {
  const duracao = numero(dados.duracaoMinutos)
  const porLado = numero(dados.jogadoresPorLado)
  const avulso = numero(dados.precoAvulso)
  const mensal = numero(precoMensal)
  const linhas: [string, string | null][] = [
    ['Tipo da quadra', dados.piso && PISOS[dados.piso]],
    ['Configuração', porLado ? `${porLado}x${porLado}` : null],
    ['Preço avulso', avulso === null ? null : emReais(avulso)],
    ['Preço mensalista', mensal === null ? null : emReais(mensal)],
    ['Intensidade', dados.intensidade && INTENSIDADES[dados.intensidade]],
    ['Duração', duracao ? rotuloDaDuracao(duracao) : null],
  ]
  return linhas.filter((linha): linha is [string, string] => Boolean(linha[1]))
}

/** Ficha do mensal: dias e horários, local, vagas e o mesmo da ficha do jogo. */
export const fichaDoMensal = (mensal: Mensal): [string, string][] => [
  ['Dias e horários', resumoDosHorarios(mensal.horarios)],
  ['Local', mensal.local],
  ['Vagas por jogo', String(mensal.vagas)],
  ...fichaDoJogo({ dados: mensal, precoMensal: mensal.precoMensal }),
]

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

/** Avulso solto: tem convite e admins próprios (o avulso de um mensal usa os do mensal). */
export const avulsoSolto = (jogo: Pick<Jogo, 'tipo' | 'mensalId'>) => jogo.tipo === 'avulso' && !jogo.mensalId

/** Ids dos admins escolhidos (o organizador fica de fora: ele é admin sempre). */
export const adminsEscolhidos = (jogadores: JogadorNoJogo[]) =>
  jogadores.filter((jogador) => jogador.administrador && jogador.origem !== 'organizador').map((jogador) => jogador.id)

/** "TE": as duas primeiras letras do nome, para quem não tem foto. */
export const iniciais = (nome: string) => nome.trim().slice(0, 2).toUpperCase()

export const rotuloDaPosicao = (posicao: JogadorNoJogo['posicao']) => POSICOES.find((item) => item.valor === posicao)?.rotulo ?? 'Sem posição'

/** Para onde levar depois de entrar por um convite (ou ao abrir um em que já participo). */
export const destinoDoConvite = (tipo: Jogo['tipo'], id: string) => (tipo === 'mensal' ? `/mensais/${id}` : `/jogos/${id}`)

/** Notificação vermelha com a mensagem da API (ex.: 409 "O jogo já começou."). */
export function avisoDeErro(titulo: string, erro: Error): Notificacao {
  const mensagem = erro instanceof ErroDaApi ? erro.message : 'A API está fora do ar. Tente de novo.'
  return { tipo: 'erro', titulo, mensagem }
}
