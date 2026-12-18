import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'

/** Aberta pelo link do e-mail de recuperar senha. */
export default function RedefinirSenha() {
  const [parametros] = useSearchParams()
  const email = parametros.get('email') ?? ''
  const token = parametros.get('token') ?? ''
  const redefinir = useMutation({
    mutationFn: (novaSenha: string) => chamar(api.POST('/contas/redefinir-senha', { body: { email, token, novaSenha } })),
  })

  if (redefinir.isSuccess) {
    return (
      <section className="cartao">
        <h1>Senha nova salva</h1>
        <Aviso tipo="sucesso">Já pode entrar com a senha nova.</Aviso>
        <Link className="botao" to="/entrar">
          Entrar
        </Link>
      </section>
    )
  }

  return (
    <Formulario titulo="Criar senha nova" botao="Salvar senha" enviando={redefinir.isPending} erro={redefinir.error} aoEnviar={(dados) => redefinir.mutate(dados.novaSenha)}>
      <p>Conta: {email}</p>
      <Campo rotulo="Senha nova (8+ caracteres, com letra minúscula e número)" name="novaSenha" type="password" autoComplete="new-password" />
    </Formulario>
  )
}
