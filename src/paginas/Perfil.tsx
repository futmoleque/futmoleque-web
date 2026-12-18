import { useNavigate } from 'react-router'
import Formulario, { Aviso, Campo } from '../componentes/Formulario.tsx'
import { useAtualizarPerfil, usePerfil, useSair } from '../sessao/sessao.ts'

/** Só abre com sessão (RotaProtegida). */
export default function Perfil() {
  const perfil = usePerfil().data!
  const atualizar = useAtualizarPerfil()
  const sair = useSair()
  const navegar = useNavigate()

  function sairDaConta() {
    sair()
    navegar('/entrar', { replace: true })
  }

  return (
    <>
      <Formulario titulo="Meu perfil" botao="Salvar" enviando={atualizar.isPending} erro={atualizar.error} aoEnviar={(dados) => atualizar.mutate(dados.nome)}>
        <p>E-mail: {perfil.email}</p>
        <Campo rotulo="Nome" name="nome" autoComplete="name" defaultValue={perfil.nome} />
        {atualizar.isSuccess && <Aviso tipo="sucesso">Perfil salvo.</Aviso>}
      </Formulario>
      <p className="centro">
        <button type="button" className="botao botao--secundario" onClick={sairDaConta}>
          Sair
        </button>
      </p>
    </>
  )
}
