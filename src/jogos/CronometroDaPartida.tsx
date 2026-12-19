import { cronometro } from './relogio.ts'
import { useCronometroDaPartida } from './useCronometroDaPartida.ts'

/** Placar do cronômetro da partida (mm:ss grande e dourado), com Iniciar (Continuar depois de pausar), Pausar e Zerar; só neste aparelho. */
export default function CronometroDaPartida({ jogoId }: { jogoId: string }) {
  const tempo = useCronometroDaPartida(jogoId)

  return (
    <section className="cronometro-da-partida" aria-label="Cronômetro da partida">
      <span className="eyebrow">Cronômetro</span>
      <strong className="cronometro-da-partida__tempo" role="timer" aria-label="Tempo marcado">
        {cronometro(tempo.tempo)}
      </strong>
      <div className="cronometro-da-partida__botoes">
        {tempo.correndo ? (
          <button type="button" className="botao botao--contorno botao--pequeno" onClick={tempo.pausar}>
            Pausar
          </button>
        ) : (
          <button type="button" className="botao botao--dourado botao--pequeno" onClick={tempo.iniciar}>
            {tempo.zerado ? 'Iniciar' : 'Continuar'}
          </button>
        )}
        <button type="button" className="botao botao--secundario botao--pequeno" disabled={tempo.zerado} onClick={tempo.zerar}>
          Zerar
        </button>
      </div>
      <small>Só neste aparelho</small>
    </section>
  )
}
