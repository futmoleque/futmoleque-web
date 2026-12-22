import type { MinhaPresenca } from './api.ts'

export type RespostaDaPresenca = 'vou' | 'naoVou'

export type EstadoDaPresenca = {
  texto: string
  tom: 'verde' | 'ambar' | 'escuro' | 'azul'
  /** A chave: ligada para quem vai (dentro ou na espera). */
  ligada: boolean
  /** Sem resposta, a chave já está desligada: "não vou" precisa de uma ação própria. */
  semResposta: boolean
}

/** Minha presença pelo estado atual: o texto e a posição da chave. */
export function estadoDaPresenca(presenca: MinhaPresenca | null): EstadoDaPresenca {
  if (presenca?.posicaoNaEspera) return { texto: `Você está na espera (${presenca.posicaoNaEspera}º)`, tom: 'ambar', ligada: true, semResposta: false }
  if (presenca?.resposta === 'vou') return { texto: 'Você está dentro', tom: 'verde', ligada: true, semResposta: false }
  if (presenca?.resposta === 'naoVou') return { texto: 'Você não vai', tom: 'escuro', ligada: false, semResposta: false }
  return { texto: 'Você ainda não respondeu', tom: 'azul', ligada: false, semResposta: true }
}
