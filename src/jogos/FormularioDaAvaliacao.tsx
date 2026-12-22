import { useState, type FormEvent } from 'react'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEnviarAvaliacao, type Avaliacao, type ParticipanteDaAvaliacao } from './api.ts'
import { avaliados, corpoDaAvaliacao, ERROS_DO_ENVIO, inicioDoFormulario, mensagemDoErro, outrosParticipantes, type Notas } from './avaliacao.ts'
import Contador from './Contador.tsx'
import { rotuloDaPosicao } from './detalhes.ts'
import Estrelas from './Estrelas.tsx'
import { ESTATISTICAS, limitar, type ChaveDaEstatistica } from './sumula.ts'

type Props = { jogoId: string; avaliacao: Avaliacao }

/**
 * Formulário da avaliação (só participante, com ela aberta): à esquerda as minhas estatísticas (com o valor atual),
 * à direita as estrelas para cada um dos outros (com as notas que eu já dei). Pode reenviar até fechar.
 */
export default function FormularioDaAvaliacao({ jogoId, avaliacao }: Props) {
  const [inicio] = useState(() => inicioDoFormulario(avaliacao))
  const [estatisticas, setEstatisticas] = useState(inicio.estatisticas)
  const [notas, setNotas] = useState<Notas>(inicio.notas)
  const enviar = useEnviarAvaliacao(jogoId)
  const notificar = useNotificar()
  const outros = outrosParticipantes(avaliacao.participantes)
  const feitos = avaliados(outros, notas)

  function mudar(chave: ChaveDaEstatistica, passo: number) {
    setEstatisticas((atuais) => ({ ...atuais, [chave]: limitar(atuais[chave] + passo) }))
  }

  function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    enviar.mutate(corpoDaAvaliacao(estatisticas, notas, outros), {
      onSuccess: () => {
        const faltam = outros.length - feitos
        notificar({
          tipo: 'sucesso',
          titulo: 'Avaliação enviada',
          mensagem: faltam ? `Falta avaliar ${faltam === 1 ? '1 jogador' : `${faltam} jogadores`}.` : 'Você avaliou todos. Dá para mudar até a avaliação fechar.',
        })
      },
    })
  }

  return (
    <form className="formulario-da-avaliacao" aria-label="Sua avaliação" onSubmit={aoEnviar}>
      <section className="cartao minhas-estatisticas" aria-labelledby="titulo-minhas-estatisticas">
        <span className="eyebrow">Sua partida</span>
        <h2 id="titulo-minhas-estatisticas">Minhas estatísticas</h2>
        <p className="minhas-estatisticas__ajuda">Marque o que você fez em campo. Os admins podem corrigir pela súmula.</p>
        <div className="minhas-estatisticas__contadores">
          {ESTATISTICAS.map((estatistica) => (
            <Contador
              key={estatistica.chave}
              titulo={estatistica.titulo}
              rotulo={estatistica.meus}
              valor={estatisticas[estatistica.chave]}
              aoMudar={(passo) => mudar(estatistica.chave, passo)}
            />
          ))}
        </div>
      </section>
      <section className="cartao avaliar-jogadores" aria-labelledby="titulo-avaliar-jogadores">
        <div className="avaliar-jogadores__cabeca">
          <div>
            <span className="eyebrow">De 1 a 5 estrelas</span>
            <h2 id="titulo-avaliar-jogadores">Avalie os jogadores</h2>
          </div>
          <Progresso feitos={feitos} total={outros.length} enviada={avaliacao.jaAvaliei} />
        </div>
        {outros.length ? (
          <ul className="avaliar-jogadores__lista">
            {outros.map((outro) => (
              <LinhaDeNota key={outro.usuarioId} participante={outro} estrelas={notas[outro.usuarioId] ?? 0} aoEscolher={(estrelas) => setNotas({ ...notas, [outro.usuarioId]: estrelas })} />
            ))}
          </ul>
        ) : (
          <p className="avaliar-jogadores__vazio">Só você jogou: não há quem avaliar. Mande as suas estatísticas.</p>
        )}
        <footer className="avaliar-jogadores__rodape">
          {enviar.isError && (
            <p className="aviso aviso--erro" role="alert">
              {mensagemDoErro(enviar.error, ERROS_DO_ENVIO)}
            </p>
          )}
          <button type="submit" className="botao botao--dourado" disabled={enviar.isPending}>
            {enviar.isPending ? 'Enviando...' : avaliacao.jaAvaliei ? 'Reenviar avaliação' : 'Enviar avaliação'}
          </button>
        </footer>
      </section>
    </form>
  )
}

/** "3 de 5 avaliados" com a barra; o selo "Avaliou" só depois de enviar (é o que a API guarda, não o formulário). */
function Progresso({ feitos, total, enviada }: { feitos: number; total: number; enviada: boolean }) {
  return (
    <div className="progresso-da-avaliacao">
      <p>
        <strong>
          {feitos} de {total}
        </strong>{' '}
        avaliados
        {enviada && <span className="selo selo--verde">Avaliou</span>}
      </p>
      <span className="progresso-da-avaliacao__barra" aria-hidden="true">
        <span style={{ width: `${total ? (feitos / total) * 100 : 100}%` }} />
      </span>
    </div>
  )
}

type PropsDaLinha = { participante: ParticipanteDaAvaliacao; estrelas: number; aoEscolher: (estrelas: number) => void }

function LinhaDeNota({ participante, estrelas, aoEscolher }: PropsDaLinha) {
  return (
    <li className={estrelas ? 'linha-de-nota linha-de-nota--feita' : 'linha-de-nota'}>
      <span className="linha-de-nota__inicial" aria-hidden="true">
        {participante.nome.charAt(0)}
      </span>
      <div className="linha-de-nota__nome">
        <strong>{participante.nome}</strong>
        <small>{rotuloDaPosicao(participante.posicao)}</small>
      </div>
      <Estrelas rotulo={`Nota para ${participante.nome}`} valor={estrelas} aoEscolher={aoEscolher} />
    </li>
  )
}
