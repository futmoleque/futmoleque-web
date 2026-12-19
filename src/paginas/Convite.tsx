import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Escudo from '../componentes/Escudo.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEntrarNoConvite, usePreviaDoConvite, type PreviaDoConvite } from '../jogos/api.ts'
import { esquecerConvitePendente } from '../jogos/convitePendente.ts'
import { avisoDeErro, destinoDoConvite } from '../jogos/detalhes.ts'
import { dataEHora, todoDia } from '../jogos/formato.ts'

/** /convite/:codigo: a prévia do mensal ou do avulso e o botão de entrar (ou Abrir, para quem já participa). */
export default function Convite() {
  const { codigo = '' } = useParams()
  const previa = usePreviaDoConvite(codigo)

  // Chegou ao convite logado: o código guardado para depois do cadastro já foi usado.
  useEffect(esquecerConvitePendente, [])

  if (previa.isPending) return <p className="carregando">Carregando...</p>
  return (
    <div className="fundo-do-jogo pagina-centralizada">
      {previa.isError ? <ConviteIndisponivel erro={previa.error} /> : <CartaoDoConvite previa={previa.data} />}
    </div>
  )
}

function CartaoDoConvite({ previa }: { previa: PreviaDoConvite }) {
  const entrar = useEntrarNoConvite(previa.codigo)
  const navegar = useNavigate()
  const notificar = useNotificar()
  const mensal = previa.tipo === 'mensal'
  const quando = mensal ? `${todoDia(previa.diaDaSemana!)} · ${previa.horarioInicio}` : dataEHora(previa.inicio!)

  const aoEntrar = () =>
    entrar.mutate(undefined, {
      onSuccess: (destino) => {
        notificar({ tipo: 'sucesso', titulo: 'Você entrou', mensagem: mensal ? `Agora você é mensalista de ${previa.nome}.` : 'Agora é só confirmar a presença.' })
        navegar(destinoDoConvite(destino.tipo, destino.id))
      },
      onError: (erro) => notificar(avisoDeErro('Não deu para entrar', erro)),
    })

  return (
    <section className="cartao cartao-do-convite" aria-labelledby="nome-do-convite">
      <Escudo className="cartao-do-convite__escudo" />
      <span className="eyebrow">Convite</span>
      <h1 id="nome-do-convite">{previa.nome}</h1>
      <span className="selo selo--azul">{mensal ? 'Mensal' : 'Avulso'}</span>
      <ul className="cartao-do-convite__dados">
        <li>
          <Icone nome="relogio" />
          {quando}
        </li>
        <li>
          <Icone nome="local" />
          {previa.local}
        </li>
        <li>
          <Icone nome="perfil" />
          Organizador: {previa.organizador}
        </li>
        <li>
          <Icone nome="pessoas" />
          {Number(previa.participantes) === 1 ? '1 participante' : `${previa.participantes} participantes`}
        </li>
      </ul>
      {previa.jaParticipo ? (
        <Link to={destinoDoConvite(previa.tipo, previa.id)} className="botao botao--dourado">
          Abrir
        </Link>
      ) : (
        <button type="button" className="botao botao--dourado" disabled={entrar.isPending} onClick={aoEntrar}>
          {mensal ? 'Entrar no mensal' : 'Entrar no jogo'}
        </button>
      )}
    </section>
  )
}

function ConviteIndisponivel({ erro }: { erro: Error }) {
  const invalido = erro instanceof ErroDaApi && erro.status === 404
  return (
    <section className="cartao cartao-de-aviso" role="alert">
      <span className="eyebrow">Convite</span>
      <h1>{invalido ? 'Convite inválido' : 'Não deu para abrir'}</h1>
      <p>{invalido ? 'Convite inválido ou trocado pelo organizador. Peça o link novo a quem te convidou.' : 'Não deu para carregar o convite agora. Tente de novo em instantes.'}</p>
      <div className="cartao-de-aviso__acoes">
        <Link to="/" className="botao">
          Voltar ao início
        </Link>
      </div>
    </section>
  )
}
