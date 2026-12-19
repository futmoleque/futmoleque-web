import { useEffect, useState } from 'react'
import { useAvaliacao, type Avaliacao, type Jogo } from './api.ts'
import { prazoDaAvaliacao } from './avaliacao.ts'
import EstadoDaLista from './EstadoDaLista.tsx'
import FormularioDaAvaliacao from './FormularioDaAvaliacao.tsx'
import PainelDoAdminDaAvaliacao from './PainelDoAdminDaAvaliacao.tsx'

/**
 * Aba Avaliação (do fim do jogo até a publicação do ranking). Com ela aberta, o participante manda as próprias
 * estatísticas e dá de 1 a 5 estrelas a cada um dos outros; os admins veem o andamento, encerram e publicam.
 * As notas são secretas: a tela nunca mostra nota de outro nem média antes da publicação.
 */
export default function AvaliacaoDoJogo({ jogo }: { jogo: Jogo }) {
  const avaliacao = useAvaliacao(jogo.id)
  const dados = avaliacao.data

  return (
    <div className="avaliacao-do-jogo">
      <EstadoDaLista consulta={avaliacao} vazia={false} marca="bola" ajuda="">
        {dados && (
          <>
            <FaixaDaAvaliacao avaliacao={dados} />
            <div className={jogo.souAdministrador ? 'avaliacao-do-jogo__corpo avaliacao-do-jogo__corpo--admin' : 'avaliacao-do-jogo__corpo'}>
              {dados.fase === 'aberta' && dados.souParticipante ? (
                <FormularioDaAvaliacao key={jogo.id} jogoId={jogo.id} avaliacao={dados} />
              ) : (
                <SemFormulario avaliacao={dados} />
              )}
              {jogo.souAdministrador && <PainelDoAdminDaAvaliacao jogoId={jogo.id} avaliacao={dados} />}
            </div>
          </>
        )}
      </EstadoDaLista>
    </div>
  )
}

/** A hora de agora, de minuto em minuto (para o "faltam ..." andar sozinho). */
function useAgoraPorMinuto() {
  const [agora, setAgora] = useState(Date.now)
  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), 60_000)
    return () => clearInterval(relogio)
  }, [])
  return agora
}

/** Faixa do topo: a fase, o prazo com a contagem regressiva e o aviso de sigilo. */
function FaixaDaAvaliacao({ avaliacao }: { avaliacao: Avaliacao }) {
  const agora = useAgoraPorMinuto()
  const prazo = avaliacao.terminaEm ? prazoDaAvaliacao(avaliacao.terminaEm, agora) : null
  const aberta = avaliacao.fase === 'aberta'

  return (
    <header className={aberta ? 'faixa-da-avaliacao' : 'faixa-da-avaliacao faixa-da-avaliacao--fechada'}>
      <div className="faixa-da-avaliacao__fase">
        <span className={aberta ? 'selo selo--verde' : 'selo selo--ambar'}>{aberta ? 'Avaliação aberta' : 'Avaliação encerrada'}</span>
        {prazo && aberta && (
          <p className="faixa-da-avaliacao__prazo" role="timer" aria-label="Prazo da avaliação">
            Fecha às <strong>{prazo.fechaAs}</strong> <span>{prazo.faltam}</span>
          </p>
        )}
        {prazo && !aberta && (
          <p className="faixa-da-avaliacao__prazo">
            Sem aprovação de um admin, o ranking sai sozinho às <strong>{prazo.fechaAs}</strong>
          </p>
        )}
      </div>
      <p className="faixa-da-avaliacao__sigilo">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="icone">
          <path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9.5h-13V11Zm6.5 4v2.5" />
        </svg>
        Suas notas são secretas: ninguém vê quem deu qual nota.
      </p>
    </header>
  )
}

/** Sem formulário: quem não jogou ou avaliação já encerrada (o ranking sai depois). */
function SemFormulario({ avaliacao }: { avaliacao: Avaliacao }) {
  const fechada = avaliacao.fase !== 'aberta'
  return (
    <section className="cartao avaliacao-sem-formulario" aria-label="Avaliação">
      <span className="eyebrow">{fechada ? 'Avaliação encerrada' : 'Avaliação'}</span>
      <h2>{fechada ? 'A avaliação fechou' : 'Você não jogou esta partida'}</h2>
      <p>
        {fechada
          ? 'Ninguém mais manda notas nem estatísticas. Agora é com os admins: o ranking sai quando um deles aprovar.'
          : 'Só quem estava confirmado no fim do jogo avalia.'}{' '}
        Os resultados aparecem aqui quando o ranking for publicado.
      </p>
    </section>
  )
}
