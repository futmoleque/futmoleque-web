import Capa from '../componentes/Capa.tsx'
import Icone from '../componentes/Icone.tsx'
import type { Jogo } from './api.ts'
import { partesDe } from './formato.ts'
import { COMENTARIO_MAXIMO, type Experiencia } from './rascunhoDaAvaliacao.ts'

type Props = { jogo: Jogo; experiencia: Experiencia; aoMudar: (parte: Partial<Experiencia>) => void }

const OPCOES = [
  { positiva: true, rotulo: 'Positiva', icone: 'positiva' },
  { positiva: false, rotulo: 'Negativa', icone: 'negativa' },
] as const

/** Etapa 1: como foi o jogo (vale para quem organiza). */
export default function EtapaDaExperiencia({ jogo, experiencia, aoMudar }: Props) {
  return (
    <>
      <CartaoDoJogo jogo={jogo} />
      <div className="avaliar__pergunta">
        <h2 id="pergunta-da-experiencia">Como foi sua experiência neste jogo?</h2>
        <p>Pense na organização e na receptividade.</p>
      </div>
      <div className="avaliar__opcoes" role="group" aria-labelledby="pergunta-da-experiencia">
        {OPCOES.map(({ positiva, rotulo, icone }) => (
          <button key={icone} type="button" className="avaliar__opcao" aria-pressed={experiencia.positiva === positiva} onClick={() => aoMudar({ positiva })}>
            {rotulo}
            <Icone nome={icone} />
          </button>
        ))}
      </div>
      <div className="avaliar__comentario">
        <textarea
          aria-label="Comentário (opcional)"
          value={experiencia.comentario}
          maxLength={COMENTARIO_MAXIMO}
          rows={3}
          placeholder="Deixe um comentário (opcional). Ele aparece, sem o seu nome, nas avaliações do organizador."
          onChange={(evento) => aoMudar({ comentario: evento.target.value })}
        />
        <small>
          {experiencia.comentario.length}/{COMENTARIO_MAXIMO}
        </small>
      </div>
    </>
  )
}

/** "12" vira "dez." */
const mesCurto = (mes: string) => new Date(2000, Number(mes) - 1).toLocaleDateString('pt-BR', { month: 'short' })

function CartaoDoJogo({ jogo }: { jogo: Jogo }) {
  const [dia, mes] = partesDe(jogo.inicio).dia.split('/')
  return (
    <article className="avaliar__jogo">
      <Capa>
        <div className="capa__texto">
          <strong>{jogo.dados.nome}</strong>
          <p>{jogo.dados.local}</p>
        </div>
      </Capa>
      <div className="avaliar__jogo-dados">
        <time dateTime={jogo.inicio}>
          <small>{mesCurto(mes)}</small>
          <b>{dia}</b>
        </time>
        <span>
          <small>Organizador:</small>
          <b>{jogo.organizador.nome}</b>
        </span>
      </div>
    </article>
  )
}
