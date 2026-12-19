import { Link } from 'react-router'
import { nomeDeExibicao } from '../api/cliente.ts'
import { PES } from '../cadastro/dados.ts'
import { ATRIBUTOS, POSICOES, SOMA_MAXIMA, type Atributos, type ChaveDoAtributo, type Posicoes } from '../cadastro/passos.ts'
import RadarDeAtributos from '../cadastro/RadarDeAtributos.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { Aviso, Dado } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { usePerfil } from '../sessao/sessao.ts'

/** Só abre com sessão (RotaProtegida). Sair fica no menu do usuário, no topo. "Editar cadastro" refaz os 3 passos, já preenchidos. */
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
    <TelaDeConta hero={hero} largura="larga">
      <div className="cartao">
        <div className="perfil__cabeca">
          <CabecaDoCartao eyebrow="Sua conta" titulo="Meu perfil" />
          {dados && (
            <Link to="/cadastro/dados" className="botao botao--secundario botao--pequeno">
              Editar cadastro
            </Link>
          )}
        </div>
        <div className={perfil.atributos ? 'perfil__corpo perfil__corpo--com-radar' : 'perfil__corpo'}>
          <div className="perfil__dados">
            <Dado rotulo="E-mail">
              {perfil.email} <span className="selo selo--verde">Confirmado</span>
            </Dado>
            {dados ? (
              <>
                <Dado rotulo="Nome completo">{dados.nome}</Dado>
                <Dado rotulo="Apelido">{dados.apelido ?? 'sem apelido'}</Dado>
                <Dado rotulo="Cidade">{`${dados.cidade}/${dados.uf}`}</Dado>
                <Dado rotulo="Pé dominante">{PES.find((pe) => pe.valor === dados.peDominante)?.rotulo}</Dado>
                {perfil.posicoes && <Dado rotulo="Posições">{textoDasPosicoes(perfil.posicoes)}</Dado>}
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
          {perfil.atributos && <PainelDeAtributos atributos={perfil.atributos} />}
        </div>
      </div>
    </TelaDeConta>
  )
}

function PainelDeAtributos({ atributos }: { atributos: Atributos }) {
  const valores = Object.fromEntries(ATRIBUTOS.map(({ chave }) => [chave, Number(atributos[chave] ?? 0)])) as Record<ChaveDoAtributo, number>
  const usados = Object.values(valores).reduce((soma, valor) => soma + valor, 0)
  return (
    <figure className="perfil__radar">
      <RadarDeAtributos valores={valores} />
      <figcaption className="dado__rotulo">
        Atributos · {usados} de {SOMA_MAXIMA} pontos
      </figcaption>
    </figure>
  )
}

const rotuloDaPosicao = (valor: string) => POSICOES.find((posicao) => posicao.valor === valor)?.rotulo ?? valor

function textoDasPosicoes({ principal, secundaria }: Posicoes) {
  if (!principal) return ''
  return secundaria ? `${rotuloDaPosicao(principal)} · ${rotuloDaPosicao(secundaria)}` : rotuloDaPosicao(principal)
}
