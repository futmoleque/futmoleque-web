import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Formulario, { Aviso } from '../componentes/Formulario.tsx'

/** Aberta pelo link do e-mail. Confirma só no clique, para leitores de link não gastarem o token. */
export default function ConfirmarEmail() {
  const [parametros] = useSearchParams()
  const email = parametros.get('email') ?? ''
  const token = parametros.get('token') ?? ''
  const confirmar = useMutation({ mutationFn: () => chamar(api.POST('/contas/confirmar-email', { body: { email, token } })) })

  if (confirmar.isSuccess) {
    return (
      <section className="cartao">
        <h1>E-mail confirmado</h1>
        <Aviso tipo="sucesso">Tudo certo, {email}.</Aviso>
        <Link className="botao" to="/entrar">
          Entrar
        </Link>
      </section>
    )
  }

  return (
    <Formulario titulo="Confirmar e-mail" botao="Confirmar" enviando={confirmar.isPending} erro={confirmar.error} aoEnviar={() => confirmar.mutate()}>
      <p>Confirme o e-mail {email} para entrar no FutMoleque.</p>
    </Formulario>
  )
}
