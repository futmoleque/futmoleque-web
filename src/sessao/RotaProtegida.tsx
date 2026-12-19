import { Navigate, Outlet, useLocation } from 'react-router'
import { passoPendente, podeAbrir } from '../cadastro/passos.ts'
import { usePerfil } from './sessao.ts'

/**
 * Só deixa passar quem está logado; os outros vão para /entrar e voltam depois do login.
 * Trava do cadastro: com o cadastro incompleto, qualquer outra rota logada leva ao passo pendente.
 */
export default function RotaProtegida() {
  const perfil = usePerfil()
  const local = useLocation()

  if (perfil.isPending) return <p className="carregando">Carregando...</p>
  if (!perfil.data) return <Navigate to="/entrar" replace state={{ de: local.pathname }} />
  if (!podeAbrir(perfil.data, local.pathname)) return <Navigate to={passoPendente(perfil.data)!} replace />
  // As telas logadas leem o perfil daqui (usePerfilLogado): se a sessão cair, esta rota já sai antes delas.
  return <Outlet context={perfil.data} />
}
