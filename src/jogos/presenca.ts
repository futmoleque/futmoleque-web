import type { MinhaPresenca } from './api.ts'

export type RespostaDaPresenca = 'vou' | 'naoVou'

/** No botão: "Dentro", "Fora", "Espera (2º)" ou "Responder". */
export function rotuloDaPresenca(presenca: MinhaPresenca | null) {
  if (presenca?.posicaoNaEspera) return `Espera (${presenca.posicaoNaEspera}º)`
  if (presenca?.resposta === 'vou') return 'Dentro'
  if (presenca?.resposta === 'naoVou') return 'Fora'
  return 'Responder'
}

/** Na folha, por extenso. */
export function textoDaPresenca(presenca: MinhaPresenca | null) {
  if (presenca?.posicaoNaEspera) return `Você está na espera (${presenca.posicaoNaEspera}º)`
  if (presenca?.resposta === 'vou') return 'Você está dentro'
  if (presenca?.resposta === 'naoVou') return 'Você não vai'
  return 'Você ainda não respondeu'
}
