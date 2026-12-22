import Icone from '../componentes/Icone.tsx'
import type { Jogo } from './api.ts'
import BarraDaInfo from './BarraDaInfo.tsx'
import CaixaDoMomento from './CaixaDoMomento.tsx'
import { fichaDoJogo, separarJogadores } from './detalhes.ts'
import { dataPorExtenso, horario } from './formato.ts'
import type { Momento } from './momento.ts'
import OrganizadorDoJogo from './OrganizadorDoJogo.tsx'
import { SuaCartaNoAvulso } from './SuaCarta.tsx'

type Props = { jogo: Jogo; momento: Momento; verJogadores: () => void; verEstatisticas: () => void }

/** Aba Info: a minha carta (só no avulso solto), o momento do jogo, quando e onde, a lotação, o organizador e a ficha; embaixo, a barra da minha presença. */
export default function InfoDoJogo({ jogo, momento, verJogadores, verEstatisticas }: Props) {
  return (
    <>
      <div className="info-do-jogo">
        <SuaCartaNoAvulso jogo={jogo} />
        <CaixaDoMomento jogo={jogo} momento={momento} verEstatisticas={verEstatisticas} />
        <section className="bloco quando-e-onde" aria-label="Quando e onde">
          <p>
            <Icone nome="relogio" />
            <span>
              <strong>{dataPorExtenso(jogo.inicio)}</strong>
              <small>{horario(jogo.inicio, jogo.fim)}</small>
            </span>
          </p>
          <p>
            <Icone nome="local" />
            <strong>{jogo.dados.local}</strong>
          </p>
        </section>
        <Lotacao jogo={jogo} verJogadores={verJogadores} />
        <OrganizadorDoJogo jogo={jogo} />
        <section className="bloco" aria-label="Detalhes do jogo">
          <dl className="ficha-do-jogo">
            {fichaDoJogo(jogo).map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <BarraDaInfo jogo={jogo} momento={momento} verEstatisticas={verEstatisticas} />
    </>
  )
}

function Lotacao({ jogo, verJogadores }: { jogo: Jogo; verJogadores: () => void }) {
  const confirmados = separarJogadores(jogo.jogadores).confirmados.length
  const vagas = Number(jogo.dados.vagas)
  const restantes = Math.max(0, vagas - confirmados)
  return (
    <section className="bloco lotacao" aria-label="Vagas">
      <p className="lotacao__numeros">
        <strong>{confirmados === 1 ? '1 confirmado' : `${confirmados} confirmados`}</strong>
        <span>{restantes === 1 ? '1 vaga restante' : `${restantes} vagas restantes`}</span>
      </p>
      <progress className={restantes ? 'lotacao__barra' : 'lotacao__barra lotacao__barra--cheia'} value={Math.min(confirmados, vagas)} max={vagas} aria-label="Vagas preenchidas" />
      <button type="button" className="link-da-tela" onClick={verJogadores}>
        Ver jogadores confirmados
        <Icone nome="avancar" />
      </button>
    </section>
  )
}
