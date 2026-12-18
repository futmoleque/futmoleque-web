import { Navigate, Outlet, useLocation } from 'react-router'
import { usePerfil } from './sessao.ts'

/** Só deixa passar quem está logado; os outros vão para /entrar e voltam depois do login. */
export default function RotaProtegida() {
  const perfil = usePerfil()
  const local = useLocation()

  if (perfil.isPending) return <p className="carregando">Carregando...</p>
  if (!perfil.data) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />
  return <Outlet />
}
