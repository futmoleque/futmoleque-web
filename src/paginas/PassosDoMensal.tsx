import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { useCriarMensal, useEditarMensal, useMembros, useMensal, useNovoCodigoDoMensal, type Mensal } from '../jogos/api.ts'
import { camposDoMensal, camposVazios, corpoDoMensal, hoje, validarJogo } from '../jogos/campos.ts'
import CamposDetalhes from '../jogos/CamposDetalhes.tsx'
import { CampoJogosPorSemana, CamposDosHorarios } from '../jogos/CamposDosHorarios.tsx'
import CamposGerais, { CampoDeData } from '../jogos/CamposGerais.tsx'
import { errosDosHorariosDaApi, horariosDe, horariosVazios, temErroNosHorarios, validarHorarios, type ErrosDosHorarios } from '../jogos/horarios.ts'
import LinkDeConvite from '../jogos/LinkDeConvite.tsx'
import ListaDeMembros from '../jogos/ListaDeMembros.tsx'
import { tratarErroDoJogo, useCamposDoJogo } from '../jogos/useCamposDoJogo.ts'

type Passo = 1 | 2 | 3

const textos: Record<Passo, { texto: ReactNode; metadados: [string, string][] }> = {
  1: {
    texto: (
      <>
        A pelada <b>fixa da semana</b>, com os jogos das <b>próximas 4 semanas</b> já marcados.
      </>
    ),
    metadados: [
      ['Passo', '1 de 3'],
      ['Repete', 'toda semana'],
      ['Custo', 'grátis'],
    ],
  },
  2: {
    texto: (
      <>
        <b>Preço</b> e <b>intensidade</b>: opcionais e só informativos.
      </>
    ),
    metadados: [
      ['Passo', '2 de 3'],
      ['Campos', 'opcionais'],
    ],
  },
  3: {
    texto: (
      <>
        Mande o <b>link</b> no grupo: quem entrar vira <b>mensalista</b>.
      </>
    ),
    metadados: [
      ['Passo', '3 de 3'],
      ['Convite', 'por link'],
    ],
  },
}

/** Os 3 passos do mensal no mesmo padrão do cadastro: hero à esquerda e o cartão do passo à direita. */
function TelaDoMensal({ passo, editando, children }: { passo: Passo; editando: boolean; children: ReactNode }) {
  const hero = {
    pilula: editando ? 'Editar mensal' : 'Novo mensal',
    titulo: (
      <>
        Sua pelada <em>mensal</em>.
      </>
    ),
    ...textos[passo],
  }
  return (
    <TelaDeConta hero={hero} largura="extralarga">
      {children}
    </TelaDeConta>
  )
}

/** Passo 1 de quem está criando: Avançar cria o mensal (POST) e segue para os detalhes. */
export function NovoMensal() {
  return <PassoGeral />
}

/** Passo 1 de quem edita (só o organizador): pré-preenchido; Avançar salva (PUT) e segue. */
export function EditarMensal() {
  const { id = '' } = useParams()
  const mensal = useMensal(id)
  return <ComMensal consulta={mensal}>{(dados) => <PassoGeral mensal={dados} />}</ComMensal>
}

const SEM_ERROS: ErrosDosHorarios = { linhas: {} }

/** Erro ao salvar o mensal: os dos horários vão para as linhas; os outros, como no jogo. */
function useErroDoMensal(setErros: Parameters<typeof tratarErroDoJogo>[1], setErrosDosHorarios: (erros: ErrosDosHorarios) => void) {
  const notificar = useNotificar()
  return (erro: unknown) => {
    const nosHorarios = erro instanceof ErroDaApi ? errosDosHorariosDaApi(erro.campos) : SEM_ERROS
    setErrosDosHorarios(nosHorarios)
    const aviso = tratarErroDoJogo(erro, setErros, 'Não deu para salvar o mensal')
    if (aviso && !temErroNosHorarios(nosHorarios)) notificar(aviso)
  }
}

function PassoGeral({ mensal }: { mensal?: Mensal }) {
  const { campos, erros, setErros, mudar } = useCamposDoJogo(mensal ? camposDoMensal(mensal) : { ...camposVazios(), data: hoje() })
  const [horarios, setHorarios] = useState(() => (mensal ? horariosDe(mensal.horarios) : horariosVazios()))
  const [errosDosHorarios, setErrosDosHorarios] = useState(SEM_ERROS)
  const duracao = Number(campos.duracaoMinutos)
  const criar = useCriarMensal()
  const editar = useEditarMensal(mensal?.id ?? '')
  const salvar = mensal ? editar : criar
  const navegar = useNavigate()
  const tratarErro = useErroDoMensal(setErros, setErrosDosHorarios)

  function mudarHorarios(novos: typeof horarios) {
    setHorarios(novos)
    setErrosDosHorarios(SEM_ERROS)
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const validado = validarJogo(campos)
    const nosHorarios = validarHorarios(horarios, duracao)
    setErrosDosHorarios(nosHorarios)
    if (!validado.ok) return setErros(validado.erros)
    if (temErroNosHorarios(nosHorarios)) return
    salvar.mutate(corpoDoMensal(validado, horarios), {
      onSuccess: (salvo) => navegar(`/mensais/${salvo.id}/detalhes`, { state: { editando: Boolean(mensal) } }),
      onError: tratarErro,
    })
  }

  return (
    <TelaDoMensal passo={1} editando={Boolean(mensal)}>
      <form className="cartao cartao--compacto passo-do-jogo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 1 de 3" titulo="Informações gerais" />
        <CamposGerais
          campos={campos}
          erros={erros}
          mudar={mudar}
          quando={
            <>
              <CampoDeData rotulo="Começa em" campos={campos} mudar={mudar} erro={erros.data} dica="O mensal vale a partir desta data." />
              <CampoJogosPorSemana horarios={horarios} duracao={duracao} aoMudar={mudarHorarios} />
            </>
          }
          depois={<CamposDosHorarios horarios={horarios} erros={errosDosHorarios} duracao={duracao} aoMudar={mudarHorarios} />}
        />
        <AcoesDoPasso voltar={mensal ? `/mensais/${mensal.id}` : '/'} rotuloDoVoltar={mensal ? 'Voltar ao mensal' : 'Cancelar'} enviando={salvar.isPending} />
      </form>
    </TelaDoMensal>
  )
}

/** Passo 2: preços e intensidade. Avançar salva (PUT) e vai ao convite (ou, editando, volta ao mensal). */
export function DetalhesDoMensal() {
  const { id = '' } = useParams()
  const mensal = useMensal(id)
  return <ComMensal consulta={mensal}>{(dados) => <PassoDetalhes mensal={dados} />}</ComMensal>
}

function PassoDetalhes({ mensal }: { mensal: Mensal }) {
  const { campos, erros, setErros, mudar } = useCamposDoJogo(camposDoMensal(mensal))
  const salvar = useEditarMensal(mensal.id)
  const tratarErro = useErroDoMensal(setErros, () => {})
  const editando = Boolean((useLocation().state as { editando?: boolean } | null)?.editando)
  const navegar = useNavigate()
  const notificar = useNotificar()

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const validado = validarJogo(campos)
    if (!validado.ok) return setErros(validado.erros)
    salvar.mutate(corpoDoMensal(validado, horariosDe(mensal.horarios)), {
      onSuccess: () => {
        if (!editando) return navegar(`/mensais/${mensal.id}/convite`)
        notificar({ tipo: 'sucesso', titulo: 'Mensal atualizado', mensagem: 'Os próximos jogos agendados já seguem os dados novos.' })
        navegar(`/mensais/${mensal.id}`)
      },
      onError: tratarErro,
    })
  }

  return (
    <TelaDoMensal passo={2} editando={editando}>
      <form className="cartao cartao--compacto passo-do-jogo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 2 de 3" titulo="Detalhes" />
        <CamposDetalhes campos={campos} erros={erros} mudar={mudar} comPrecoMensal />
        <AcoesDoPasso voltar={`/mensais/${mensal.id}/editar`} enviando={salvar.isPending} botao={editando ? 'Salvar' : 'Avançar'} />
      </form>
    </TelaDoMensal>
  )
}

/** Passo 3: o link de convite e quem já entrou. Concluir leva à página do mensal. */
export function ConviteDoMensal() {
  const { id = '' } = useParams()
  const mensal = useMensal(id)
  const membros = useMembros(id)
  const novoCodigo = useNovoCodigoDoMensal(id)
  return (
    <ComMensal consulta={mensal}>
      {(dados) => (
        <TelaDoMensal passo={3} editando={false}>
          <section className="cartao cartao--compacto passo-do-jogo">
            <CabecaDoCartao eyebrow="Passo 3 de 3" titulo="Convide seus mensalistas" />
            {dados.codigoConvite ? (
              <LinkDeConvite codigo={dados.codigoConvite} aoGerarNovo={() => novoCodigo.mutate()} gerando={novoCodigo.isPending} />
            ) : (
              <p className="estado-da-lista">Só o organizador vê o link de convite.</p>
            )}
            <ListaDeMembros consulta={membros} total={Number(dados.mensalistas)} />
            <div className="acoes-do-passo">
              <Link to={`/mensais/${id}/detalhes`} className="botao botao--secundario">
                Voltar
              </Link>
              <Link to={`/mensais/${id}`} className="botao">
                Concluir
              </Link>
            </div>
          </section>
        </TelaDoMensal>
      )}
    </ComMensal>
  )
}

type Consulta = ReturnType<typeof useMensal>

/** Carregando, mensal que não existe (404 também para quem não é do mensal) ou o conteúdo. */
export function ComMensal({ consulta, children }: { consulta: Consulta; children: (mensal: Mensal) => ReactNode }) {
  if (consulta.isPending) return <p className="carregando">Carregando...</p>
  if (consulta.isError) {
    const naoEncontrado = consulta.error instanceof ErroDaApi && consulta.error.status === 404
    return (
      <div className="conteudo pagina pagina--estreita">
        <section className="cartao">
          <CabecaDoCartao eyebrow="Mensal" titulo={naoEncontrado ? 'Mensal não encontrado' : 'Não deu para carregar'} />
          <p>{naoEncontrado ? 'Esse mensal não existe ou você não participa dele. Peça o link de convite ao organizador.' : 'Tente de novo em instantes.'}</p>
          <Link to="/" className="botao">
            Voltar ao início
          </Link>
        </section>
      </div>
    )
  }
  return <>{children(consulta.data)}</>
}
