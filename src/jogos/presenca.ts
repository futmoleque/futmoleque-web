import type { MinhaPresenca } from './api.ts'

export type RespostaDaPresenca = 'vou' | 'naoVou'

export type EstadoDaPresenca = {
  texto: string
  tom: 'verde' | 'ambar' | 'escuro' | 'azul'
  acoes: { resposta: RespostaDaPresenca; rotulo: string }[]
}

/**
 * Minha presença pelo estado atual, com uma ação só: dentro ou na espera, "Não vou mais"; fora, "Vou".
 * Quem ainda não respondeu escolhe entre Vou e Não vou. Nunca aparece o botão do estado em que já estou.
 */
export function estadoDaPresenca(presenca: MinhaPresenca | null): EstadoDaPresenca {
  if (presenca?.posicaoNaEspera) return { texto: `Você está na espera (${presenca.posicaoNaEspera}º)`, tom: 'ambar', acoes: [{ resposta: 'naoVou', rotulo: 'Não vou mais' }] }
  if (presenca?.resposta === 'vou') return { texto: 'Você está dentro', tom: 'verde', acoes: [{ resposta: 'naoVou', rotulo: 'Não vou mais' }] }
  if (presenca?.resposta === 'naoVou') return { texto: 'Você não vai', tom: 'escuro', acoes: [{ resposta: 'vou', rotulo: 'Vou' }] }
  return {
    texto: 'Você ainda não respondeu',
    tom: 'azul',
    acoes: [
      { resposta: 'vou', rotulo: 'Vou' },
      { resposta: 'naoVou', rotulo: 'Não vou' },
    ],
  }
}
