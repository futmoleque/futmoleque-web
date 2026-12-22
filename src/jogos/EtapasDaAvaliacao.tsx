import { useEffect, useRef, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'
import { useEnviarAvaliacao, type Avaliacao, type CorpoDaAvaliacao, type Jogo, type ParticipanteDaAvaliacao } from './api.ts'
import { ERROS_DO_ENVIO, mensagemDoErro, outrosParticipantes } from './avaliacao.ts'
import EtapaDaExperiencia from './EtapaDaExperiencia.tsx'
import EtapaDasEstatisticas from './EtapaDasEstatisticas.tsx'
import EtapaDasNotas from './EtapaDasNotas.tsx'
import EtapaDoFim from './EtapaDoFim.tsx'
import { corpoDaAvaliacao, formularioDe, semNota, useRascunhoDaAvaliacao } from './rascunhoDaAvaliacao.ts'
import { useEtapas, type Etapa } from './useEtapas.ts'

type Props = { jogo: Jogo; avaliacao: Avaliacao; eu: ParticipanteDaAvaliacao }

/**
 * A avaliação de quem jogou, uma etapa por tela. Nada vai para a API antes de Finalizar; até lá, o que eu marquei
 * fica no rascunho.
 */
export default function EtapasDaAvaliacao({ jogo, avaliacao, eu }: Props) {
  const { rascunho, mudarExperiencia, mudarEstatisticas, darNota, tirarNotas, apagar } = useRascunhoDaAvaliacao(usePerfilLogado().id, jogo.id)
  const enviar = useEnviarAvaliacao(jogo.id)
  const notificar = useNotificar()
  const navegar = useNavigate()

  const souOrganizador = jogo.organizador.id === eu.usuarioId
  const outros = outrosParticipantes(avaliacao.participantes)
  const formulario = formularioDe(avaliacao, rascunho)
  const faltam = semNota(outros, formulario.notas)
  const etapas: Etapa[] = [...(souOrganizador ? [] : (['experiencia'] as const)), 'estatisticas', ...(outros.length ? (['notas'] as const) : []), 'fim']
  const { etapa, irPara, avancar, voltar } = useEtapas(etapas)

  const sairParaOJogo = (aba = '') => navegar(`/jogos/${jogo.id}${aba}`, { replace: true })

  function finalizar() {
    const corpo = corpoDaAvaliacao(formulario, outros, souOrganizador)
    enviar.mutateAsync(corpo).then(
      () => {
        apagar()
        notificar({ tipo: 'sucesso', titulo: 'Avaliação enviada', mensagem: faltam.length ? `Falta dar nota a ${jogadores(faltam.length)}.` : 'Dá para mudar até a avaliação fechar.' })
        sairParaOJogo('?aba=estatisticas')
      },
      (erro: Error) => aoFalhar(erro, corpo),
    )
  }

  /** O envio que falha já buscou tudo de novo: a lista de participantes e a fase são as de agora. */
  function aoFalhar(erro: Error, corpo: CorpoDaAvaliacao) {
    const sairam = quemSaiu(erro, corpo)
    if (sairam.length) tirarNotas(sairam)
    // A tela pode ter mudado de fase com o erro: a notificação aparece de qualquer jeito.
    if (erro instanceof ErroDaApi && (erro.status === 403 || erro.status === 409)) notificar({ tipo: 'erro', titulo: 'Avaliação não enviada', mensagem: mensagemDoErro(erro, ERROS_DO_ENVIO) })
  }

  function aoSairDaPartida() {
    apagar()
    notificar({ tipo: 'sucesso', titulo: 'Tudo certo', mensagem: 'Você saiu da lista de quem jogou.' })
    sairParaOJogo()
  }

  const tela = { voltar, tituloDaTela: 'Avaliação' }
  switch (etapa) {
    case 'experiencia':
      return (
        <TelaDaEtapa key={etapa} {...tela} acao={<BotaoContinuar disabled={formulario.experiencia.positiva === null} onClick={avancar} />}>
          <EtapaDaExperiencia jogo={jogo} experiencia={formulario.experiencia} aoMudar={mudarExperiencia} />
        </TelaDaEtapa>
      )
    case 'estatisticas':
      return (
        <TelaDaEtapa key={etapa} {...tela} tituloDaTela="Estatísticas" acao={<BotaoContinuar onClick={avancar} />}>
          <EtapaDasEstatisticas jogoId={jogo.id} eu={eu} valores={formulario.estatisticas} aoMudar={mudarEstatisticas} aoSairDaPartida={aoSairDaPartida} />
        </TelaDaEtapa>
      )
    case 'notas':
      return (
        <TelaDaEtapa key={etapa} {...tela} acao={<BotaoContinuar onClick={avancar} />}>
          <EtapaDasNotas jogoId={jogo.id} outros={outros} notas={formulario.notas} aoDarNota={darNota} aoTerminar={avancar} />
        </TelaDaEtapa>
      )
    default:
      return (
        <TelaDaEtapa
          key={etapa}
          {...tela}
          acao={
            <button type="button" className="botao botao--grande botao--dourado" disabled={enviar.isPending} onClick={faltam.length ? () => irPara('notas') : finalizar}>
              {enviar.isPending ? 'Enviando...' : faltam.length ? 'Avaliar quem falta' : 'Finalizar e salvar'}
            </button>
          }
        >
          <EtapaDoFim faltam={faltam} terminaEm={avaliacao.terminaEm} erro={enviar.error && avisoDoErro(enviar.error, enviar.variables, outros)} enviando={enviar.isPending} salvarAssimMesmo={finalizar} />
        </TelaDaEtapa>
      )
  }
}

const jogadores = (quantos: number) => (quantos === 1 ? '1 jogador' : `${quantos} jogadores`)

/** Quem marcou "Não fui" depois que eu abri a tela: a API recusa a nota dele (400 em Notas[i].UsuarioId). */
function quemSaiu(erro: Error, corpo: CorpoDaAvaliacao) {
  if (!(erro instanceof ErroDaApi) || erro.status !== 400) return []
  const indices = Object.keys(erro.campos).map((campo) => /^notas\[(\d+)\]\.usuarioId$/i.exec(campo)?.[1])
  return indices.flatMap((indice) => (indice === undefined ? [] : (corpo.notas[Number(indice)]?.usuarioId ?? [])))
}

function avisoDoErro(erro: Error, corpo: CorpoDaAvaliacao, outros: ParticipanteDaAvaliacao[]) {
  const sairam = quemSaiu(erro, corpo)
  if (!sairam.length || outros.some((outro) => sairam.includes(outro.usuarioId))) return mensagemDoErro(erro, ERROS_DO_ENVIO)
  return `${sairam.length === 1 ? 'Um jogador avisou que não foi ao jogo e saiu' : `${sairam.length} jogadores avisaram que não foram ao jogo e saíram`} da avaliação. Nada foi enviado ainda: salve de novo.`
}

type PropsDaTela = { tituloDaTela: string; voltar?: () => void; acao: ReactNode; children: ReactNode }

/** Uma etapa: o palco, o conteúdo (que recebe o foco ao trocar de etapa) e a barra com voltar e o próximo passo. */
function TelaDaEtapa({ tituloDaTela, voltar, acao, children }: PropsDaTela) {
  const conteudo = useRef<HTMLDivElement>(null)
  useEffect(() => conteudo.current?.focus(), [])
  return (
    <TelaCheia
      titulo={tituloDaTela}
      palco
      className="avaliar"
      barra={
        <div className="avaliar__passos">
          {voltar && (
            <button type="button" className="avaliar__voltar" aria-label="Voltar uma etapa" onClick={voltar}>
              <Icone nome="voltar" />
            </button>
          )}
          {acao}
        </div>
      }
    >
      <div ref={conteudo} className="avaliar__etapa" tabIndex={-1}>
        {children}
      </div>
    </TelaCheia>
  )
}

const BotaoContinuar = (props: { disabled?: boolean; onClick: () => void }) => (
  <button type="button" className="botao botao--grande botao--dourado" {...props}>
    Continuar
  </button>
)
