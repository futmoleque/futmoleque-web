import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { ErroDaApi } from '../api/cliente.ts'
import Formulario, { Campo } from '../componentes/Formulario.tsx'
import ReenviarConfirmacao from '../componentes/ReenviarConfirmacao.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { useEntrar, usePerfil } from '../sessao/sessao.ts'

export default function Entrar() {
  const perfil = usePerfil()
  const entrar = useEntrar()
  const navegar = useNavigate()
  const destino = (useLocation().state as { de?: string } | null)?.de ?? '/perfil'
  const naoConfirmado = entrar.error instanceof ErroDaApi && entrar.error.status === 403

  if (perfil.data) return <Navigate to={destino} replace />

  return (
    <TelaDeConta>
      <Formulario
        eyebrow="Bem-vindo de volta"
        titulo="Entrar"
        botao="Entrar"
        enviando={entrar.isPending}
        erro={entrar.error}
        aoEnviar={(dados) => entrar.mutate({ email: dados.email, senha: dados.senha }, { onSuccess: () => navegar(destino, { replace: true }) })}
        rodape={
          <>
            Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
          </>
        }
      >
        <Campo rotulo="E-mail" name="email" type="email" autoComplete="email" />
        <Campo rotulo="Senha" name="senha" type="password" autoComplete="current-password" />
        <Link to="/recuperar-senha" className="link-pequeno">
          Esqueci a senha
        </Link>
        {naoConfirmado && entrar.variables && <ReenviarConfirmacao email={entrar.variables.email} />}
      </Formulario>
    </TelaDeConta>
  )
}
