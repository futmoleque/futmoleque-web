import { Navigate, Outlet, useLocation } from 'react-router'
import { ROTA_DO_CADASTRO, usePerfil } from './sessao.ts'

/**
 * Só deixa passar quem está logado; os outros vão para /entrar e voltam depois do login.
 * Trava do cadastro: com o cadastro incompleto, qualquer rota logada leva aos passos do cadastro.
 */
export default function RotaProtegida() {
  const perfil = usePerfil()
  const local = useLocation()

  if (perfil.isPending) return <p className="carregando">Carregando...</p>
  if (!perfil.data) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />
  if (!perfil.data.cadastroCompleto && !local.pathname.startsWith('/cadastro/')) return <Navigate to={ROTA_DO_CADASTRO} replace />
  return <Outlet />
}
