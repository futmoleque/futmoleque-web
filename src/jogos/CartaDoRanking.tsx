import CartaDePremio from '../cartinha/CartaDePremio.tsx'
import type { Premio } from '../cartinha/especiais.ts'
import { useFotoDoJogador } from '../cartinha/foto.ts'
import { numerosDaCarta, valorDoRanking, type ChaveDoRanking, type LinhaDoRanking, type Rankings } from './resultado.ts'

type Props = {
  premio: Premio
  quem: Pick<LinhaDoRanking, 'usuarioId' | 'nome' | 'posicaoEmCampo' | 'fotoAtualizadaEm' | 'valor'>
  /** De onde saem os números da carta. */
  rankings: Rankings
  /** A lista do valor grande no alto. */
  chave?: ChaveDoRanking
  rodape?: string
}

/** Carta de prêmio de alguém do ranking: a foto, o valor que deu o lugar e os números dele no período. */
export default function CartaDoRanking({ premio, quem, rankings, chave = 'nota', rodape }: Props) {
  const foto = useFotoDoJogador(quem.usuarioId, quem.fotoAtualizadaEm).data
  return <CartaDePremio premio={premio} nome={quem.nome} posicao={quem.posicaoEmCampo} foto={foto} nota={valorDoRanking(chave, quem.valor)} numeros={numerosDaCarta(rankings, quem.usuarioId)} rodape={rodape} />
}
