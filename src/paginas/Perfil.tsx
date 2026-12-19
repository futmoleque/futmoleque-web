import { Link } from 'react-router'
import { nomeDeExibicao } from '../api/cliente.ts'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { Aviso, Dado } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { PES } from '../cadastro/dados.ts'
import { usePerfil } from '../sessao/sessao.ts'

/** Só abre com sessão (RotaProtegida). Sair fica no menu do usuário, no topo. Editar os dados vem na Tela 14 (SCRUM-70). */
export default function Perfil() {
  const perfil = usePerfil().data!
  const dados = perfil.dados

  const hero = {
    pilula: 'Meu perfil',
    titulo: (
      <>
        Fala, <em>{nomeDeExibicao(perfil)}</em>!
      </>
    ),
    texto: (
      <>
        Logo aqui vai a sua <b>cartinha de jogador</b>, com gols, assistências e prêmios de <b>melhor da partida</b>.
      </>
    ),
    metadados: [
      ['Conta', 'confirmada'],
      ['Cadastro', perfil.cadastroCompleto ? 'completo' : 'pendente'],
    ] as [string, string][],
  }

  return (
    <TelaDeConta hero={hero}>
      <div className="cartao">
        <CabecaDoCartao eyebrow="Sua conta" titulo="Meu perfil" />
        <Dado rotulo="E-mail">
          {perfil.email} <span className="selo selo--verde">Confirmado</span>
        </Dado>
        {dados ? (
          <>
            <Dado rotulo="Nome completo">{dados.nome}</Dado>
            <Dado rotulo="Apelido">{dados.apelido ?? 'sem apelido'}</Dado>
            <Dado rotulo="Cidade">{`${dados.cidade}/${dados.uf}`}</Dado>
            <Dado rotulo="Pé dominante">{PES.find((pe) => pe.valor === dados.peDominante)?.rotulo}</Dado>
          </>
        ) : (
          <>
            <Aviso tipo="nota">Falta completar o seu cadastro de jogador.</Aviso>
            <Link to="/cadastro/dados" className="botao botao--largo">
              Completar cadastro
            </Link>
          </>
        )}
      </div>
    </TelaDeConta>
  )
}
