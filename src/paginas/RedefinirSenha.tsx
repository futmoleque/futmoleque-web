import { useMutation } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Cartao from '../componentes/Cartao.tsx'
import Formulario, { Aviso, Campo, Dado } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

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
      <TelaDeConta>
        <Cartao eyebrow="Tudo certo" titulo="Senha nova salva">
          <Aviso tipo="sucesso">Já pode entrar com a senha nova.</Aviso>
          <Link className="botao botao--largo" to="/entrar">
            Entrar
          </Link>
        </Cartao>
      </TelaDeConta>
    )
  }

  return (
    <TelaDeConta>
      <Formulario eyebrow="Nova senha" titulo="Criar senha nova" botao="Salvar senha" enviando={redefinir.isPending} erro={redefinir.error} aoEnviar={(dados) => redefinir.mutate(dados.novaSenha)}>
        <Dado rotulo="Conta">{email}</Dado>
        <Campo rotulo="Senha nova" name="novaSenha" type="password" autoComplete="new-password" dica="8 ou mais caracteres, com letra minúscula e número." />
      </Formulario>
    </TelaDeConta>
  )
}
