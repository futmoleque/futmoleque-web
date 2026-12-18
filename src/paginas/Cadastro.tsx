import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Cartao from '../componentes/Cartao.tsx'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'
import ReenviarConfirmacao from '../componentes/ReenviarConfirmacao.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

type Dados = { nome: string; email: string; senha: string }

export default function Cadastro() {
  const cadastrar = useMutation({ mutationFn: (dados: Dados) => chamar(api.POST('/contas/cadastro', { body: dados })) })

  if (cadastrar.isSuccess) {
    return (
      <TelaDeConta>
        <Cartao eyebrow="Quase lá" titulo="Confirme seu e-mail">
          <Aviso tipo="sucesso">Conta criada! Enviamos um link de confirmação para {cadastrar.data.email}.</Aviso>
          <ReenviarConfirmacao email={cadastrar.data.email} />
        </Cartao>
      </TelaDeConta>
    )
  }

  return (
    <TelaDeConta>
      <Formulario
        eyebrow="Entre para o time"
        titulo="Criar conta"
        botao="Criar conta"
        enviando={cadastrar.isPending}
        erro={cadastrar.error}
        aoEnviar={(dados) => cadastrar.mutate(dados as Dados)}
        rodape={
          <>
            Já tem conta? <Link to="/entrar">Entrar</Link>
          </>
        }
      >
        <Campo rotulo="Nome" name="nome" autoComplete="name" />
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
        <Campo rotulo="Senha" name="senha" type="password" autoComplete="new-password" dica="8 ou mais caracteres, com letra minúscula e número." />
      </Formulario>
    </TelaDeConta>
  )
}
