import { Link } from 'react-router'
import Escudo from '../componentes/Escudo.tsx'
import Icone from '../componentes/Icone.tsx'
import type { JogoResumo } from './api.ts'
import { dataEHora, seloDaPresenca } from './formato.ts'

/**
 * Próximas peladas, uma por linha: escudo e nome, data e horário em destaque, local, o selo da presença
 * e "Ver detalhes da pelada". O "escudo vs escudo" entra quando houver sorteio de times.
 */
export default function ListaDeJogos({ jogos }: { jogos: JogoResumo[] }) {
  return (
    <ul className="lista-de-jogos">
      {jogos.map((jogo) => {
        const selo = jogo.situacao === 'cancelado' ? { texto: 'Cancelado', tom: 'escuro' } : seloDaPresenca(jogo.minhaPresenca, jogo)
        return (
          <li key={jogo.id} className={jogo.situacao === 'cancelado' ? 'linha-do-jogo linha-do-jogo--cancelado' : 'linha-do-jogo'}>
            <Escudo className="linha-do-jogo__escudo" />
            <div className="linha-do-jogo__nome">
              <strong>{jogo.nome}</strong>
              <span>{jogo.tipo === 'mensal' ? 'Mensal' : jogo.nomeDoMensal ? `Avulso · ${jogo.nomeDoMensal}` : 'Avulso'}</span>
            </div>
            <div className="linha-do-jogo__quando">
              <strong>{dataEHora(jogo.inicio)}</strong>
              <span>
                <Icone nome="local" className="icone icone--mini" />
                {jogo.local}
              </span>
            </div>
            <span className={`selo selo--${selo.tom}`}>{selo.texto}</span>
            <Link to={`/jogos/${jogo.id}`} className="botao botao--contorno botao--pequeno linha-do-jogo__detalhes">
              Ver detalhes da pelada
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
