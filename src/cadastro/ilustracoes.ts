import chute from './atributos/chute.webp'
import defesa from './atributos/defesa.webp'
import drible from './atributos/drible.webp'
import fisico from './atributos/fisico.webp'
import folego from './atributos/folego.webp'
import passe from './atributos/passe.webp'
import velocidade from './atributos/velocidade.webp'
import ambidestro from './pes/ambidestro.webp'
import direito from './pes/direito.webp'
import esquerdo from './pes/esquerdo.webp'
import ala from './posicoes/ala.webp'
import ata from './posicoes/ata.webp'
import gol from './posicoes/gol.webp'
import mei from './posicoes/mei.webp'
import vol from './posicoes/vol.webp'
import zag from './posicoes/zag.webp'
import type { PeDominante } from './dados.ts'
import type { ChaveDoAtributo, Posicao } from './passos.ts'

/**
 * Ilustrações dos cartões dos passos 2 e 3, recortadas de docs/referencia-posicoes.jpg e docs/referencia-atributos.jpg.
 * Fôlego não tem ilustração na referência: por ora é a do Ala espelhada.
 */
export const ILUSTRACAO_DA_POSICAO: Record<Posicao, string> = { GOL: gol, ZAG: zag, ALA: ala, VOL: vol, MEI: mei, ATA: ata }

/** Do pé dominante (passo 1), recortadas de docs/referencia-pe.webp. */
export const ILUSTRACAO_DO_PE: Record<PeDominante, string> = { direito, esquerdo, ambidestro }

export const ILUSTRACAO_DO_ATRIBUTO: Record<ChaveDoAtributo, string> = { velocidade, chute, passe, drible, defesa, fisico, folego }
