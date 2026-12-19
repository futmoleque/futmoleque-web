import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { api, chamar } from '../api/cliente.ts'
import Cartao from '../componentes/Cartao.tsx'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'
import ReenviarConfirmacao from '../componentes/ReenviarConfirmacao.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

type Dados = { email: string; senha: string }

export default function Cadastro() {
  const cadastrar = useMutation({ mutationFn: (dados: Dados) => chamar(api.POST('/contas/cadastro', { body: dados })) })
  const [senhasDiferentes, setSenhasDiferentes] = useState(false)

  // A confirmação só é conferida aqui: para a API vão o e-mail e a senha.
  function enviar({ email, senha, confirmarSenha }: Record<string, string>) {
    const diferentes = senha !== confirmarSenha
    setSenhasDiferentes(diferentes)
    if (!diferentes) cadastrar.mutate({ email, senha })
  }

  // A API responde igual para e-mail novo ou já cadastrado (não revela quem tem conta): a mensagem também é uma só.
  if (cadastrar.isSuccess) {
    return (
      <TelaDeConta>
        <Cartao eyebrow="Quase lá" titulo="Confirme seu e-mail">
          <Aviso tipo="sucesso">Enviamos um e-mail para {cadastrar.variables.email}. Abra o link dele para seguir.</Aviso>
          <ReenviarConfirmacao email={cadastrar.variables.email} />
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
        compacto
        aoEnviar={enviar}
        rodape={
          <>
            Já tem conta? <Link to="/entrar">Entrar</Link>
          </>
        }
      >
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
        <Campo rotulo="Senha" name="senha" type="password" autoComplete="new-password" dica="8 ou mais caracteres, com letra minúscula e número." />
        <Campo rotulo="Confirmar senha" name="confirmarSenha" type="password" autoComplete="new-password" erro={senhasDiferentes ? 'As senhas não são iguais.' : undefined} />
      </Formulario>
    </TelaDeConta>
  )
}
