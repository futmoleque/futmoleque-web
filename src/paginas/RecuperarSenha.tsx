import { useMutation } from '@tanstack/react-query'
import { api, chamar } from '../api/cliente.ts'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'

export default function RecuperarSenha() {
  const recuperar = useMutation({ mutationFn: (email: string) => chamar(api.POST('/contas/recuperar-senha', { body: { email } })) })

  if (recuperar.isSuccess) {
    return (
      <section className="cartao">
        <h1>Confira seu e-mail</h1>
        <Aviso tipo="sucesso">Se houver uma conta com {recuperar.variables}, enviamos um link para criar uma senha nova.</Aviso>
      </section>
    )
  }

  return (
    <Formulario titulo="Recuperar senha" botao="Enviar link" enviando={recuperar.isPending} erro={recuperar.error} aoEnviar={(dados) => recuperar.mutate(dados.email)}>
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
    </Formulario>
  )
}
