import { Link } from 'react-router'
import type { JogoAnterior } from './api.ts'
import { formatarNota } from './avaliacao.ts'
import { dataEHora, partesDe } from './formato.ts'
import { useMomentoDoJogo } from './useMomentoDoJogo.ts'
import { ESTATISTICAS } from './sumula.ts'

/** Os jogos que já terminaram, um por linha: os meus números, a nota e os caminhos para as estatísticas e o resultado da votação. */
export default function ListaDeAnteriores({ anteriores }: { anteriores: JogoAnterior[] }) {
  return (
    <ul className="lista-de-anteriores">
      {anteriores.map((anterior) => (
        <LinhaDoAnterior key={anterior.jogo.id} anterior={anterior} />
      ))}
    </ul>
  )
}

/** Com o ano só quando não é o de agora: "Quarta, 16/12 · 20:00" ou "Quarta, 17/12 · 20:00 · 2025". */
function quandoFoi(inicio: string) {
  const ano = partesDe(inicio).data.slice(0, 4)
  return ano === String(new Date().getFullYear()) ? dataEHora(inicio) : `${dataEHora(inicio)} · ${ano}`
}

function LinhaDoAnterior({ anterior: { jogo, minhasEstatisticas, minhaNota } }: { anterior: JogoAnterior }) {
  const pagina = `/jogos/${jogo.id}`
  const publicado = useMomentoDoJogo(jogo).tipo === 'publicado'
  return (
    <li className="jogo-anterior">
      <div className="jogo-anterior__nome">
        <strong>{jogo.nome}</strong>
        <span>{quandoFoi(jogo.inicio)}</span>
        <span>{jogo.tipo === 'mensal' ? 'Mensal' : jogo.nomeDoMensal ? `Avulso · ${jogo.nomeDoMensal}` : 'Avulso'}</span>
      </div>
      <dl className="jogo-anterior__numeros" aria-label={`Seus números em ${jogo.nome}`}>
        {ESTATISTICAS.map(({ chave, titulo, curto }) => (
          <div key={chave}>
            <dt>
              <abbr title={titulo}>{curto}</abbr>
            </dt>
            <dd>{Number(minhasEstatisticas[chave])}</dd>
          </div>
        ))}
        <div className="jogo-anterior__nota">
          <dt>Nota</dt>
          <dd>{minhaNota === null ? '–' : formatarNota(minhaNota)}</dd>
        </div>
      </dl>
      <div className="jogo-anterior__acoes">
        <Link to={`${pagina}?aba=estatisticas`} className="botao botao--contorno botao--pequeno" aria-label={`Estatísticas de ${jogo.nome}`}>
          Estatísticas
        </Link>
        {publicado ? (
          <Link to={`${pagina}/resultados`} className="botao botao--dourado botao--pequeno" aria-label={`Resultado da votação de ${jogo.nome}`}>
            Resultado
          </Link>
        ) : (
          <span className="selo selo--escuro">Sem resultado ainda</span>
        )}
      </div>
    </li>
  )
}
