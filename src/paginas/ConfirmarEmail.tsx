import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Cartao from '../componentes/Cartao.tsx'
import Formulario, { Aviso, Dado } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

/** Aberta pelo link do e-mail. Confirma só no clique, para leitores de link não gastarem o token. */
export default function ConfirmarEmail() {
  const [parametros] = useSearchParams()
  const email = parametros.get('email') ?? ''
  const token = parametros.get('token') ?? ''
  const confirmar = useMutation({ mutationFn: () => chamar(api.POST('/contas/confirmar-email', { body: { email, token } })) })

  if (confirmar.isSuccess) {
    return (
      <TelaDeConta>
        <Cartao eyebrow="Tudo certo" titulo="E-mail confirmado">
          <Aviso tipo="sucesso">Tudo certo, {email}.</Aviso>
          <Link className="botao botao--largo" to="/entrar">
            Entrar
          </Link>
        </Cartao>
      </TelaDeConta>
    )
  }

  return (
    <TelaDeConta>
      <Formulario eyebrow="Último passo" titulo="Confirmar e-mail" botao="Confirmar" enviando={confirmar.isPending} erro={confirmar.error} aoEnviar={() => confirmar.mutate()}>
        <p>Confirme o seu e-mail para entrar no FutMoleque.</p>
        <Dado rotulo="E-mail">{email}</Dado>
      </Formulario>
    </TelaDeConta>
  )
}
