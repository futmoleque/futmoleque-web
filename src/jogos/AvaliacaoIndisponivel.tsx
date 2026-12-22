import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import TelaCheia from '../componentes/TelaCheia.tsx'
import type { FaseDaAvaliacao, Jogo } from './api.ts'

type Props = { jogo: Jogo; fase: FaseDaAvaliacao }

/** Sem etapas: avaliação que ainda não abriu ou já fechou, ou quem não jogou. */
export default function AvaliacaoIndisponivel({ jogo, fase }: Props) {
  const { titulo, texto } = motivo(jogo, fase)
  return (
    <TelaCheia titulo="Avaliação" palco className="avaliar" barra={<Saida jogoId={jogo.id} publicada={fase === 'publicada'} />}>
      <section className="avaliar__recado">
        <span className="avaliar__marca">
          <Icone nome={fase === 'aberta' ? 'bola' : 'relogio'} />
        </span>
        <h2>{titulo}</h2>
        <p>{texto}</p>
      </section>
    </TelaCheia>
  )
}

function motivo(jogo: Jogo, fase: FaseDaAvaliacao) {
  if (jogo.situacao === 'cancelado') return { titulo: 'Jogo cancelado', texto: 'Sem jogo, não há o que avaliar.' }
  switch (fase) {
    case 'aberta':
      return { titulo: 'Você não jogou esta partida', texto: 'Só quem estava dentro no fim do jogo avalia. O ranking aparece no jogo quando for publicado.' }
    case 'lancamento':
      return { titulo: 'A votação ainda não abriu', texto: 'Os admins estão fechando as estatísticas. Ela abre quando terminarem ou, no máximo, 1h30 depois do fim do jogo.' }
    case 'encerrada':
      return { titulo: 'A votação fechou', texto: 'Ninguém mais manda notas nem estatísticas. O ranking sai quando um admin aprovar.' }
    case 'publicada':
      return { titulo: 'O ranking já saiu', texto: 'A votação desta partida terminou. Veja como todo mundo foi.' }
    default:
      return { titulo: 'A votação ainda não abriu', texto: 'Ela abre depois do jogo, quando os admins fecharem as estatísticas, e dura até 24 horas.' }
  }
}

const Saida = ({ jogoId, publicada }: { jogoId: string; publicada: boolean }) => (
  <Link to={publicada ? `/jogos/${jogoId}/resultados` : `/jogos/${jogoId}`} replace className="botao botao--grande botao--dourado">
    {publicada ? 'Ver ranking' : 'Voltar ao jogo'}
  </Link>
)
