import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Cartao from '../componentes/Cartao.tsx'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

export default function RecuperarSenha() {
  const recuperar = useMutation({ mutationFn: (email: string) => chamar(api.POST('/contas/recuperar-senha', { body: { email } })) })
  const voltar = (
    <>
      Lembrou? <Link to="/entrar">Entrar</Link>
    </>
  )

  if (recuperar.isSuccess) {
    return (
      <TelaDeConta>
        <Cartao eyebrow="Link enviado" titulo="Confira seu e-mail" rodape={voltar}>
          <Aviso tipo="sucesso">Se houver uma conta com {recuperar.variables}, enviamos um link para criar uma senha nova.</Aviso>
        </Cartao>
      </TelaDeConta>
    )
  }

  return (
    <TelaDeConta>
      <Formulario
        eyebrow="Esqueceu a senha?"
        titulo="Recuperar senha"
        botao="Enviar link"
        enviando={recuperar.isPending}
        erro={recuperar.error}
        aoEnviar={(dados) => recuperar.mutate(dados.email)}
        rodape={voltar}
      >
        <p>Mandamos um link para o seu e-mail para você criar uma senha nova.</p>
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
      </Formulario>
    </TelaDeConta>
  )
}
