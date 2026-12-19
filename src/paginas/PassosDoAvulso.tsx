import type { FormEvent, ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import CampoDoForm from '../componentes/CampoDoForm.tsx'
import Combobox from '../componentes/Combobox.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { useCriarAvulso, useEditarJogo, useJogo, useMensais, useMensal, useNovoCodigoDoJogo, type Jogo, type Mensal } from '../jogos/api.ts'
import { camposDe, camposVazios, validarJogo, type CamposDoJogo } from '../jogos/campos.ts'
import CamposDetalhes from '../jogos/CamposDetalhes.tsx'
import CamposGerais from '../jogos/CamposGerais.tsx'
import { cruzaComOMensal, MENSAGEM_DE_CONFLITO } from '../jogos/conflito.ts'
import { todoDia } from '../jogos/formato.ts'
import LinkDeConvite from '../jogos/LinkDeConvite.tsx'
import { tratarErroDoJogo, useCamposDoJogo } from '../jogos/useCamposDoJogo.ts'

type Passo = 1 | 2 | 3

const textos: Record<Passo, ReactNode> = {
  1: (
    <>
      Um jogo <b>numa data só</b>: solto ou de um <b>mensal</b>, sem cruzar o horário dele.
    </>
  ),
  2: (
    <>
      <b>Preço</b>, <b>intensidade</b> e <b>idade</b>: opcionais e só informativos.
    </>
  ),
  3: (
    <>
      Mande o <b>link</b> para quem você quer chamar.
    </>
  ),
}

/** Os passos do avulso no padrão do cadastro. Avulso de mensal tem 2 passos (os mensalistas já são convidados); o solto tem 3. */
function TelaDoAvulso({ passo, total, editando, children }: { passo: Passo; total: number; editando: boolean; children: ReactNode }) {
  const hero = {
    pilula: editando ? 'Editar jogo' : 'Novo avulso',
    titulo: (
      <>
        Marque um <em>avulso</em>.
      </>
    ),
    texto: textos[passo],
    metadados: [
      ['Passo', `${passo} de ${total}`],
      ['Convite', 'por link'],
    ] as [string, string][],
  }
  return (
    <TelaDeConta hero={hero} largura="extralarga">
      {children}
    </TelaDeConta>
  )
}

/** O avulso de um mensal começa com os dados do mensal (menos o dia, que precisa ser outro horário). */
function camposDoMensal(mensal: Mensal): CamposDoJogo {
  return { ...camposDe(mensal.jogo), nome: `Avulso · ${mensal.jogo.nome}`.slice(0, 60), data: '' }
}

/** /avulsos/novo (com ?mensal={id} quando aberto pela página do mensal). Avançar cria o avulso (POST /jogos) e segue. */
export function NovoAvulso() {
  const mensalId = useSearchParams()[0].get('mensal')
  const mensal = useMensal(mensalId ?? '')
  if (!mensalId) return <PassoGeral />
  if (mensal.isPending) return <p className="carregando">Carregando...</p>
  return <PassoGeral mensalInicial={mensal.data} key={mensalId} />
}

/** /jogos/:id/editar (só o organizador): pré-preenchido; Avançar salva (PUT /jogos/{id}) e segue. */
export function EditarJogo() {
  const { id = '' } = useParams()
  return <ComJogo id={id}>{(jogo) => <PassoGeral jogo={jogo} />}</ComJogo>
}

function PassoGeral({ jogo, mensalInicial }: { jogo?: Jogo; mensalInicial?: Mensal }) {
  const iniciais = jogo ? camposDe(jogo.dados) : mensalInicial ? camposDoMensal(mensalInicial) : camposVazios()
  const { campos, erros, setErros, mudar } = useCamposDoJogo(iniciais)
  const [mensalId, setMensalId] = useMensalEscolhido(jogo?.mensalId ?? mensalInicial?.id ?? '')
  const mensal = useMensal(mensalId)
  const conflito = !jogo?.tipo || jogo.tipo === 'avulso' ? Boolean(mensal.data && cruzaComOMensal(campos, mensal.data)) : false
  const criar = useCriarAvulso()
  const editar = useEditarJogo(jogo?.id ?? '')
  const salvar = jogo ? editar : criar
  const navegar = useNavigate()
  const notificar = useNotificar()

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const validado = validarJogo(campos)
    if (!validado.ok) return setErros(validado.erros)
    const aoSalvar = {
      onSuccess: (salvo: Jogo) => navegar(`/jogos/${salvo.id}/detalhes`, { state: { editando: Boolean(jogo) } }),
      onError: (erro: Error) => {
        // Conflito com o mensal (409): o aviso vai para o campo do dia, como o aviso antecipado.
        if (erro instanceof ErroDaApi && erro.status === 409) return setErros({ data: erro.message || MENSAGEM_DE_CONFLITO })
        const aviso = tratarErroDoJogo(erro, setErros, 'Não deu para salvar o avulso')
        if (aviso) notificar(aviso)
      },
    }
    if (jogo) editar.mutate({ jogo: validado.dados }, aoSalvar)
    else criar.mutate({ mensalId: mensalId || null, jogo: validado.dados }, aoSalvar)
  }

  const voltar = jogo ? `/jogos/${jogo.id}` : mensalInicial ? `/mensais/${mensalInicial.id}` : '/'
  return (
    <TelaDoAvulso passo={1} total={mensalId ? 2 : 3} editando={Boolean(jogo)}>
      <form className="cartao cartao--compacto passo-do-jogo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow={`Passo 1 de ${mensalId ? 2 : 3}`} titulo="Informações gerais" />
        <CamposGerais
          campos={campos}
          erros={erros}
          mudar={mudar}
          avisoDoDia={conflito ? MENSAGEM_DE_CONFLITO : undefined}
          antes={jogo ? undefined : <EscolhaDoMensal valor={mensalId} aoEscolher={setMensalId} />}
          dicaDoDia={mensal.data ? `O mensal joga ${todoDia(mensal.data.diaDaSemana).toLowerCase()}, às ${mensal.data.jogo.horarioInicio}.` : undefined}
        />
        <AcoesDoPasso voltar={voltar} rotuloDoVoltar={jogo ? 'Voltar ao jogo' : 'Cancelar'} enviando={salvar.isPending} />
      </form>
    </TelaDoAvulso>
  )
}

/** Mensal escolhido para o avulso (vazio = avulso solto). */
function useMensalEscolhido(inicial: string) {
  const [busca, setBusca] = useSearchParams()
  const valor = busca.get('mensal') ?? inicial
  return [
    valor,
    (novo: string) => {
      const proxima = new URLSearchParams(busca)
      if (novo) proxima.set('mensal', novo)
      else proxima.delete('mensal')
      setBusca(proxima, { replace: true })
    },
  ] as const
}

/** Avulso solto ou de um mensal que eu organizo (só o organizador cria avulso do mensal). */
function EscolhaDoMensal({ valor, aoEscolher }: { valor: string; aoEscolher: (mensalId: string) => void }) {
  const meus = (useMensais().data ?? []).filter((mensal) => mensal.meuPapel === 'organizador')
  const opcoes = [{ valor: '', rotulo: 'Nenhum (avulso solto)' }, ...meus.map((mensal) => ({ valor: mensal.id, rotulo: mensal.nome }))]
  return (
    <CampoDoForm rotulo="Do mensal" nome="mensalId" dica={valor ? 'Os mensalistas são convidados.' : 'Solto: você chama pelo link.'}>
      {(atributos) => <Combobox {...atributos} opcoes={opcoes} valor={valor} aoEscolher={aoEscolher} placeholder="Do mensal" />}
    </CampoDoForm>
  )
}

/** Passo 2: preço avulso, intensidade e idade. Avançar salva; o solto vai ao convite, o de mensal (ou quem edita) à página do jogo. */
export function DetalhesDoJogo() {
  const { id = '' } = useParams()
  return <ComJogo id={id}>{(jogo) => <PassoDetalhes jogo={jogo} />}</ComJogo>
}

function PassoDetalhes({ jogo }: { jogo: Jogo }) {
  const { campos, erros, setErros, mudar } = useCamposDoJogo(camposDe(jogo.dados))
  const salvar = useEditarJogo(jogo.id)
  const editando = Boolean((useLocation().state as { editando?: boolean } | null)?.editando)
  const solto = jogo.tipo === 'avulso' && !jogo.mensalId
  const total = solto ? 3 : 2
  const navegar = useNavigate()
  const notificar = useNotificar()

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const validado = validarJogo(campos)
    if (!validado.ok) return setErros(validado.erros)
    salvar.mutate(
      { jogo: validado.dados },
      {
        onSuccess: () => {
          if (solto && !editando) return navegar(`/jogos/${jogo.id}/convite`)
          notificar({ tipo: 'sucesso', titulo: editando ? 'Jogo atualizado' : 'Avulso criado', mensagem: 'Dados salvos com sucesso.' })
          navegar(`/jogos/${jogo.id}`)
        },
        onError: (erro) => {
          const aviso = tratarErroDoJogo(erro, setErros, 'Não deu para salvar o avulso')
          if (aviso) notificar(aviso)
        },
      },
    )
  }

  return (
    <TelaDoAvulso passo={2} total={total} editando={editando}>
      <form className="cartao cartao--compacto passo-do-jogo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow={`Passo 2 de ${total}`} titulo="Detalhes" />
        <CamposDetalhes campos={campos} erros={erros} mudar={mudar} comPrecoMensal={false} />
        <AcoesDoPasso voltar={`/jogos/${jogo.id}/editar`} enviando={salvar.isPending} botao={solto && !editando ? 'Avançar' : 'Salvar'} />
      </form>
    </TelaDoAvulso>
  )
}

/** Passo 3 do avulso solto: o link de convite e quem já confirmou. Concluir leva à página do jogo. */
export function ConviteDoAvulso() {
  const { id = '' } = useParams()
  const novoCodigo = useNovoCodigoDoJogo(id)
  return (
    <ComJogo id={id}>
      {(jogo) => (
        <TelaDoAvulso passo={3} total={3} editando={false}>
          <section className="cartao cartao--compacto passo-do-jogo">
            <CabecaDoCartao eyebrow="Passo 3 de 3" titulo="Chame a galera" />
            {jogo.codigoConvite ? (
              <LinkDeConvite codigo={jogo.codigoConvite} aoGerarNovo={() => novoCodigo.mutate()} gerando={novoCodigo.isPending} />
            ) : (
              <p className="estado-da-lista">Só o organizador do avulso solto vê o link de convite.</p>
            )}
            <p className="estado-da-lista">
              {jogo.jogadores.length} {jogo.jogadores.length === 1 ? 'jogador no jogo' : 'jogadores no jogo'} até agora.
            </p>
            <div className="acoes-do-passo">
              <Link to={`/jogos/${id}/detalhes`} className="botao botao--secundario">
                Voltar
              </Link>
              <Link to={`/jogos/${id}`} className="botao">
                Concluir
              </Link>
            </div>
          </section>
        </TelaDoAvulso>
      )}
    </ComJogo>
  )
}

/** Carregando, jogo que não existe (404 também para quem não participa) ou o conteúdo. */
function ComJogo({ id, children }: { id: string; children: (jogo: Jogo) => ReactNode }) {
  const consulta = useJogo(id)
  if (consulta.isPending) return <p className="carregando">Carregando...</p>
  if (consulta.isError) {
    const naoEncontrado = consulta.error instanceof ErroDaApi && consulta.error.status === 404
    return (
      <div className="conteudo pagina pagina--estreita">
        <section className="cartao">
          <CabecaDoCartao eyebrow="Jogo" titulo={naoEncontrado ? 'Jogo não encontrado' : 'Não deu para carregar'} />
          <p>{naoEncontrado ? 'Esse jogo não existe ou você não participa dele.' : 'Tente de novo em instantes.'}</p>
          <Link to="/" className="botao">
            Voltar ao início
          </Link>
        </section>
      </div>
    )
  }
  return <>{children(consulta.data)}</>
}
