import type { JogadorNoJogo } from './api.ts'
import Avatar from './Avatar.tsx'
import NomeDoJogador from './NomeDoJogador.tsx'

type Props = { titulo: string; jogadores: JogadorNoJogo[]; aoTocar: (jogador: JogadorNoJogo) => void }

/** Um time e os seus jogadores; tocar num deles abre a escolha do time. */
export default function QuadroDoTime({ titulo, jogadores, aoTocar }: Props) {
  return (
    <section className="quadro-do-time" aria-label={titulo}>
      <h2>
        {titulo} <small>{jogadores.length}</small>
      </h2>
      {jogadores.length ? (
        <ul>
          {jogadores.map((jogador) => (
            <li key={jogador.id}>
              <button type="button" className="quadro-do-time__jogador" aria-label={`Trocar o time de ${jogador.nome}`} onClick={() => aoTocar(jogador)}>
                <Avatar usuarioId={jogador.id} nome={jogador.nome} foto={jogador.fotoAtualizadaEm} posicao={jogador.posicao} />
                <NomeDoJogador jogador={jogador} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>Ninguém ainda.</p>
      )}
    </section>
  )
}
