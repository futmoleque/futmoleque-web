import { useNavigate } from 'react-router'
import Formulario, { Aviso, Campo, Dado } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { useAtualizarPerfil, usePerfil, useSair } from '../sessao/sessao.ts'

/** Só abre com sessão (RotaProtegida). */
export default function Perfil() {
  const perfil = usePerfil().data!
  const atualizar = useAtualizarPerfil()
  const sair = useSair()
  const navegar = useNavigate()
  const primeiroNome = perfil.nome.split(' ')[0]

  function sairDaConta() {
    sair()
    navegar('/entrar', { replace: true })
  }

  const hero = {
    pilula: 'Meu perfil',
    titulo: (
      <>
        Fala, <em>{primeiroNome}</em>!
      </>
    ),
    texto: (
      <>
        Logo aqui vai a sua <b>cartinha de jogador</b>, com gols, assistências e prêmios de <b>melhor da partida</b>.
      </>
    ),
    metadados: [
      ['Conta', 'confirmada'],
      ['Cartinha', 'em breve'],
    ] as [string, string][],
  }

  return (
    <TelaDeConta hero={hero}>
      <Formulario
        eyebrow="Sua conta"
        titulo="Meu perfil"
        botao="Salvar"
        enviando={atualizar.isPending}
        erro={atualizar.error}
        aoEnviar={(dados) => atualizar.mutate(dados.nome)}
        rodape={
          <button type="button" className="botao botao--secundario botao--largo" onClick={sairDaConta}>
            Sair
          </button>
        }
      >
        <Dado rotulo="E-mail">
          {perfil.email} <span className="selo selo--verde">Confirmado</span>
        </Dado>
        <Campo rotulo="Nome" name="nome" autoComplete="name" defaultValue={perfil.nome} />
        {atualizar.isSuccess && <Aviso tipo="sucesso">Perfil salvo.</Aviso>}
      </Formulario>
    </TelaDeConta>
  )
}
