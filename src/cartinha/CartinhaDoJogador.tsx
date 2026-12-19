import type { Perfil } from '../api/cliente.ts'
import Cartinha from './Cartinha.tsx'
import { cartinhaDoPerfil, useFotoDoPerfil } from './foto.ts'

/** Cartinha de quem está logado, com a foto salva (usada no início e no perfil). */
export default function CartinhaDoJogador({ perfil }: { perfil: Perfil }) {
  const foto = useFotoDoPerfil(perfil.cartinha.fotoAtualizadaEm).data
  return <Cartinha {...cartinhaDoPerfil(perfil, foto)} />
}
