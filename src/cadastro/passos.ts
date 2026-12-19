import { ErroDaApi, type Perfil } from '../api/cliente.ts'
import type { components } from '../api/esquema.ts'
import type { Notificacao } from '../componentes/notificacoes.ts'

export type Posicoes = components['schemas']['Posicoes']
export type Atributos = components['schemas']['Atributos']

/** Os 4 passos do cadastro completo (RN02 a RN04), na ordem. */
export const PASSOS = ['/cadastro/dados', '/cadastro/pe', '/cadastro/posicoes', '/cadastro/atributos'] as const

/** Primeiro passo ainda não salvo; null com o cadastro completo. */
export function passoPendente(perfil: Perfil) {
  if (perfil.cadastroCompleto) return null
  if (perfil.dados?.cidadeId == null) return PASSOS[0]
  if (!perfil.peDominante) return PASSOS[1]
  if (!perfil.posicoes) return PASSOS[2]
  return PASSOS[3]
}

/** Trava: com o cadastro incompleto, só abrem o passo pendente e os anteriores a ele. */
export function podeAbrir(perfil: Perfil, caminho: string) {
  const pendente = passoPendente(perfil)
  if (!pendente) return true
  const indice = PASSOS.findIndex((passo) => passo === caminho)
  return indice !== -1 && indice <= PASSOS.indexOf(pendente)
}

export const CADASTRO_CONCLUIDO: Notificacao = { tipo: 'sucesso', titulo: 'Cadastro concluído', mensagem: 'Dados salvos com sucesso.' }
export const CADASTRO_ATUALIZADO: Notificacao = { tipo: 'sucesso', titulo: 'Cadastro atualizado', mensagem: 'Dados salvos com sucesso.' }

/** Erro ao salvar um passo: a tela fica onde está e a notificação vermelha explica. */
export function erroNoCadastro(erro: Error): Notificacao {
  const detalhe = erro instanceof ErroDaApi && erro.status === 400 ? `${erro.message} ` : ''
  return { tipo: 'erro', titulo: 'Erro no processo de cadastro', mensagem: `${detalhe}Tente novamente.` }
}

/** Passo 2: o pé dominante, com o rótulo do cartão e a perna do chute. */
export const PES = [
  { valor: 'direito', rotulo: 'Destro', detalhe: 'perna direita' },
  { valor: 'esquerdo', rotulo: 'Canhoto', detalhe: 'perna esquerda' },
  { valor: 'ambidestro', rotulo: 'Ambidestro', detalhe: 'as duas pernas' },
] as const

export type PeDominante = (typeof PES)[number]['valor']

export const POSICOES = [
  { valor: 'GOL', rotulo: 'Goleiro' },
  { valor: 'ZAG', rotulo: 'Zagueiro' },
  { valor: 'ALA', rotulo: 'Ala' },
  { valor: 'VOL', rotulo: 'Volante' },
  { valor: 'MEI', rotulo: 'Meia' },
  { valor: 'ATA', rotulo: 'Atacante' },
] as const

export type Posicao = (typeof POSICOES)[number]['valor']

export const ATRIBUTOS = [
  { chave: 'velocidade', rotulo: 'Velocidade', sigla: 'VEL' },
  { chave: 'chute', rotulo: 'Chute', sigla: 'CHU' },
  { chave: 'passe', rotulo: 'Passe', sigla: 'PAS' },
  { chave: 'drible', rotulo: 'Drible', sigla: 'DRI' },
  { chave: 'defesa', rotulo: 'Defesa', sigla: 'DEF' },
  { chave: 'fisico', rotulo: 'Físico', sigla: 'FÍS' },
  { chave: 'folego', rotulo: 'Fôlego', sigla: 'FOL' },
] as const

export type ChaveDoAtributo = (typeof ATRIBUTOS)[number]['chave']

/** RN04: cada atributo de 0 a 5, com soma de no máximo 15. */
export const VALOR_MAXIMO = 5
export const SOMA_MAXIMA = 15

/** Novo valor de um atributo, entre 0 e 5 e sem deixar a soma passar de 15. */
export function limitarAtributo(valores: Record<ChaveDoAtributo, number>, chave: ChaveDoAtributo, desejado: number) {
  const outros = Object.entries(valores).reduce((soma, [nome, valor]) => (nome === chave ? soma : soma + valor), 0)
  return Math.max(0, Math.min(desejado, VALOR_MAXIMO, SOMA_MAXIMA - outros))
}
