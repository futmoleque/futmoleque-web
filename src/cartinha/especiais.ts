import type { Categoria } from './notas.ts'

/**
 * Cartas de prêmio (docs/regras-de-negocio.md, "Categorias da carta"): a inform dos destaques da partida e do pódio,
 * no metal da carta base de quem ganhou; a do top 12 do mês; a do top 12 do ano; e a Bola Bucha, do pior da partida.
 */
export type Premio = `inform-${Categoria}` | 'mes' | 'ano' | 'bucha'

export const PREMIOS: Record<Premio, string> = {
  'inform-bronze': 'Inform bronze',
  'inform-prata': 'Inform prata',
  'inform-ouro': 'Inform ouro',
  mes: 'Melhores do mês',
  ano: 'Inform MVP · Melhores do ano',
  bucha: 'Bola Bucha · O pior da partida',
}

/** A inform de cada um. Quem não tem conta não tem carta base: fica com a bronze, a de quem começa. */
export const informDe = (cartaBase: Categoria | null): Premio => `inform-${cartaBase ?? 'bronze'}`
