import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'
import ReenviarConfirmacao from '../componentes/ReenviarConfirmacao.tsx'

type Dados = { nome: string; email: string; senha: string }

export default function Cadastro() {
  const cadastrar = useMutation({ mutationFn: (dados: Dados) => chamar(api.POST('/contas/cadastro', { body: dados })) })

  if (cadastrar.isSuccess) {
    return (
      <section className="cartao">
        <h1>Confirme seu e-mail</h1>
        <Aviso tipo="sucesso">Conta criada! Enviamos um link de confirmação para {cadastrar.data.email}.</Aviso>
        <ReenviarConfirmacao email={cadastrar.data.email} />
      </section>
    )
  }

  return (
    <Formulario
      titulo="Criar conta"
      botao="Criar conta"
      enviando={cadastrar.isPending}
      erro={cadastrar.error}
      aoEnviar={(dados) => cadastrar.mutate(dados as Dados)}
    >
      <Campo rotulo="Nome" name="nome" autoComplete="name" />
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
      <Campo rotulo="Senha (8+ caracteres, com letra minúscula e número)" name="senha" type="password" autoComplete="new-password" />
      <p className="dica">
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
    </Formulario>
  )
}
