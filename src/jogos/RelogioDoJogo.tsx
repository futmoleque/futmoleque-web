import Icone from '../componentes/Icone.tsx'
import { comecaEm, cronometro, faltamMinutos, type EstadoDoRelogio } from './relogio.ts'

/** Selo vermelho "AO VIVO" com o ponto pulsando. */
function SeloAoVivo() {
  return (
    <span className="selo selo--ao-vivo">
      <span className="ponto-ao-vivo" aria-hidden="true" />
      AO VIVO
    </span>
  )
}

const SeloEncerrado = () => <span className="selo selo--encerrado">Encerrado</span>

/**
 * Versão completa, da página do jogo: ao vivo com o cronômetro, a barra até o fim e "faltam N min";
 * "Começa em ..." no dia do jogo; "Encerrado" depois do fim. Jogo de outro dia ou cancelado: nada.
 */
export function RelogioDoJogo({ estado, fimAs }: { estado: EstadoDoRelogio; fimAs: string }) {
  if (estado.fase === 'aoVivo')
    return (
      <div className="relogio-do-jogo relogio-do-jogo--ao-vivo" role="timer" aria-label="Tempo de jogo">
        <div className="relogio-do-jogo__linha">
          <SeloAoVivo />
          <strong className="relogio-do-jogo__tempo">{cronometro(estado.decorrido)}</strong>
        </div>
        <progress className="barra-do-jogo" value={estado.decorrido} max={estado.total} aria-label="Andamento do jogo" />
        <small>
          {faltamMinutos(estado.faltam)} · fim às {fimAs}
        </small>
      </div>
    )
  if (estado.fase === 'comecaHoje')
    return (
      <p className="relogio-do-jogo relogio-do-jogo--hoje">
        <Icone nome="relogio" className="icone icone--mini" />
        {comecaEm(estado.faltaParaComecar)}
      </p>
    )
  if (estado.fase === 'encerrado')
    return (
      <p className="relogio-do-jogo relogio-do-jogo--encerrado" role="status">
        <SeloEncerrado />
        Terminou às {fimAs}
      </p>
    )
  return null
}

/** Versão compacta, das listas: selo e mm:ss, "Começa em ..." ou "Encerrado". */
export function RelogioCompacto({ estado }: { estado: EstadoDoRelogio }) {
  if (estado.fase === 'aoVivo')
    return (
      <div className="relogio-compacto" role="timer" aria-label="Tempo de jogo">
        <SeloAoVivo />
        <b className="relogio-compacto__tempo">{cronometro(estado.decorrido)}</b>
      </div>
    )
  if (estado.fase === 'comecaHoje')
    return (
      <div className="relogio-compacto relogio-compacto--hoje">
        <Icone nome="relogio" className="icone icone--mini" />
        {comecaEm(estado.faltaParaComecar)}
      </div>
    )
  if (estado.fase === 'encerrado')
    return (
      <div className="relogio-compacto">
        <SeloEncerrado />
      </div>
    )
  return null
}
