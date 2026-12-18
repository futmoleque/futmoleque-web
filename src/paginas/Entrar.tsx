import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Formulario, { Campo } from '../componentes/Formulario.tsx'
import ReenviarConfirmacao from '../componentes/ReenviarConfirmacao.tsx'
import { useEntrar, usePerfil } from '../sessao/sessao.ts'

export default function Entrar() {
  const perfil = usePerfil()
  const entrar = useEntrar()
  const navegar = useNavigate()
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/perfil'
  const naoConfirmado = entrar.error instanceof ErroDaApi && entrar.error.status === 403

  if (perfil.data) return <Navigate to={destino} replace />

  return (
    <Formulario
      titulo="Entrar"
      botao="Entrar"
      enviando={entrar.isPending}
      erro={entrar.error}
      aoEnviar={(dados) => entrar.mutate({ email: dados.email, senha: dados.senha }, { onSuccess: () => navegar(destino, { replace: true }) })}
    >
      <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
      <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" />
      {naoConfirmado && entrar.variables && <ReenviarConfirmacao email={entrar.variables.email} />}
      <p className="dica">
        <Link to="/recuperar-senha">Esqueci a senha</Link> · <Link to="/cadastro">Criar conta</Link>
      </p>
    </Formulario>
  )
}
