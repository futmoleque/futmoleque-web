import { useNavigate, useParams } from 'react-router'
import { useNotificar } from '../componentes/notificacoes.ts'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useAgora } from '../componentes/useAgora.ts'
import {
  useAdicionarAoJogo,
  useAdicionarAoMensal,
  useConvidarParaOJogo,
  useMembros,
  useNovoCodigoDoJogo,
  useNovoCodigoDoMensal,
  type Jogo,
  type Mensal,
} from '../jogos/api.ts'
import ComJogo from '../jogos/ComJogo.tsx'
import ComMensal from '../jogos/ComMensal.tsx'
import ConvidarJogadores from '../jogos/ConvidarJogadores.tsx'
import ConvidarPeloLink from '../jogos/ConvidarPeloLink.tsx'
import { avulsoSolto } from '../jogos/detalhes.ts'
import InserirSemConta from '../jogos/InserirSemConta.tsx'

/** /jogos/:id/convidar */
export function ConvidarParaOJogo() {
  const { id = '' } = useParams()
  return <ComJogo id={id}>{(jogo) => (jogo.souAdministrador ? <NoJogo jogo={jogo} /> : <SoAdmins />)}</ComJogo>
}

/** /mensais/:id/convidar */
export function ConvidarParaOMensal() {
  const { id = '' } = useParams()
  return <ComMensal id={id}>{(mensal) => (mensal.souAdministrador ? <NoMensal mensal={mensal} /> : <SoAdmins />)}</ComMensal>
}

const SoAdmins = () => (
  <TelaCheia titulo="Convidar jogadores">
    <p className="estado-da-lista">Só os admins convidam jogadores.</p>
  </TelaCheia>
)

/** Antes do início, quem é chamado fica em Convidados até responder; com o jogo rolando, entra confirmado. */
function NoJogo({ jogo }: { jogo: Jogo }) {
  const comecou = Date.parse(jogo.inicio) <= useAgora(jogo.inicio)
  const convidar = useConvidarParaOJogo(jogo.id)
  const adicionar = useAdicionarAoJogo(jogo.id)
  const novoCodigo = useNovoCodigoDoJogo(jogo.id)
  const concluir = useConcluir(`/jogos/${jogo.id}?aba=jogadores`)

  return (
    <ConvidarJogadores
      titulo="Convidar jogadores"
      ajuda={comecou ? 'Com o jogo rolando, quem você chamar já entra confirmado.' : 'Quem você chamar responde ao convite no app.'}
      convidar={comecou ? adicionar : convidar}
      jaEstao={jogo.jogadores.map((jogador) => jogador.id)}
      outroJeito={<InserirSemConta jogoId={jogo.id} comExplicacao />}
      aoConcluir={(quantos) => (comecou ? concluir('Jogadores no jogo', quantos, 'entrou', 'entraram') : concluir('Convites enviados', quantos, 'foi convidado', 'foram convidados'))}
    >
      {avulsoSolto(jogo) && !comecou && jogo.codigoConvite && <ConvidarPeloLink codigo={jogo.codigoConvite} nomeDaPelada={jogo.dados.nome} gerarNovo={() => novoCodigo.mutateAsync(undefined)} gerando={novoCodigo.isPending} />}
    </ConvidarJogadores>
  )
}

function NoMensal({ mensal }: { mensal: Mensal }) {
  const membros = useMembros(mensal.id)
  const convidar = useAdicionarAoMensal(mensal.id)
  const novoCodigo = useNovoCodigoDoMensal(mensal.id)
  const concluir = useConcluir(`/mensais/${mensal.id}/mensalistas`)

  return (
    <ConvidarJogadores
      titulo="Convidar mensalistas"
      ajuda="Quem você chamar vira mensalista e vai para os jogos que ainda não começaram."
      convidar={convidar}
      jaEstao={(membros.data ?? []).map((membro) => membro.id)}
      aoConcluir={(quantos) => concluir('Mensalistas novos', quantos, 'entrou', 'entraram')}
    >
      {mensal.codigoConvite && <ConvidarPeloLink codigo={mensal.codigoConvite} nomeDaPelada={mensal.nome} gerarNovo={() => novoCodigo.mutateAsync(undefined)} gerando={novoCodigo.isPending} />}
    </ConvidarJogadores>
  )
}

/** Avisa e volta para a lista onde os convidados aparecem. */
function useConcluir(destino: string) {
  const navegar = useNavigate()
  const notificar = useNotificar()
  return (titulo: string, quantos: number, um: string, varios: string) => {
    notificar({ tipo: 'sucesso', titulo, mensagem: quantos === 1 ? `1 jogador ${um}.` : `${quantos} jogadores ${varios}.` })
    navegar(destino, { replace: true })
  }
}
