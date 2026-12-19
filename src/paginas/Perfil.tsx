import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { nomeDeExibicao, type Perfil as PerfilDaApi } from '../api/cliente.ts'
import { isoParaTexto, mascararCelular } from '../cadastro/dados.ts'
import { ATRIBUTOS, PES, POSICOES, SOMA_MAXIMA, type Atributos, type ChaveDoAtributo } from '../cadastro/passos.ts'
import RadarDeAtributos from '../cadastro/RadarDeAtributos.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { Aviso } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { usePerfil } from '../sessao/sessao.ts'

/**
 * Só abre com sessão (RotaProtegida). À esquerda a cartinha (nome, posições e pé em selos, radar dos atributos);
 * à direita os dados da conta numa grade de rótulo e valor. "Editar cadastro" refaz os 4 passos, já preenchidos.
 * Sair fica no menu do usuário, no topo.
 */
export default function Perfil() {
  const perfil = usePerfil().data!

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
      <section className="cartao perfil">
        <div className="perfil__cabeca">
          <CabecaDoCartao eyebrow="Sua conta" titulo="Meu perfil" />
          {perfil.dados && (
            <Link to="/cadastro/dados" className="botao botao--secundario botao--pequeno">
              Editar cadastro
            </Link>
          )}
        </div>
        {perfil.dados ? (
          <div className="perfil__corpo">
            <Cartinha perfil={perfil} />
            <DadosDaConta perfil={perfil} />
          </div>
        ) : (
          <>
            <Aviso tipo="nota">Falta completar o seu cadastro de jogador.</Aviso>
            <Link to="/cadastro/dados" className="botao botao--largo">
              Completar cadastro
            </Link>
          </>
        )}
      </section>
    </TelaDeConta>
  )
}

/** Prévia da cartinha do jogador: nome de exibição, cidade, selos de posição e pé, e o radar dos atributos. */
function Cartinha({ perfil }: { perfil: PerfilDaApi }) {
  const { posicoes, peDominante, atributos, dados } = perfil
  const pe = PES.find((opcao) => opcao.valor === peDominante)
  return (
    <figure className="cartinha" aria-label="Sua cartinha">
      <figcaption className="cartinha__cabeca">
        <span className="cartinha__nome">{nomeDeExibicao(perfil)}</span>
        {dados?.cidade && <span className="cartinha__cidade">{`${dados.cidade}/${dados.uf}`}</span>}
      </figcaption>
      <ul className="cartinha__selos" aria-label="Posições e pé dominante">
        {posicoes?.principal && (
          <li className="selo selo--principal" title={`Principal: ${rotuloDaPosicao(posicoes.principal)}`}>
            {posicoes.principal}
          </li>
        )}
        {posicoes?.secundaria && (
          <li className="selo selo--lilas" title={`Secundária: ${rotuloDaPosicao(posicoes.secundaria)}`}>
            {posicoes.secundaria}
          </li>
        )}
        {pe && <li className="selo selo--pe">{pe.rotulo}</li>}
      </ul>
      {atributos && <PainelDeAtributos atributos={atributos} />}
    </figure>
  )
}

function PainelDeAtributos({ atributos }: { atributos: Atributos }) {
  const valores = Object.fromEntries(ATRIBUTOS.map(({ chave }) => [chave, Number(atributos[chave] ?? 0)])) as Record<ChaveDoAtributo, number>
  const usados = Object.values(valores).reduce((soma, valor) => soma + valor, 0)
  return (
    <>
      <RadarDeAtributos valores={valores} />
      <span className="cartinha__pontos">
        Atributos · {usados} de {SOMA_MAXIMA} pontos
      </span>
    </>
  )
}

/** Dados da conta em grade: rótulo à esquerda, valor à direita, alinhados. */
function DadosDaConta({ perfil }: { perfil: PerfilDaApi }) {
  const dados = perfil.dados!
  const pe = PES.find((opcao) => opcao.valor === perfil.peDominante)
  const linhas: [string, ReactNode][] = [
    ['E-mail', perfil.email],
    ['Nome', dados.nome],
    ['Nascimento', dados.dataNascimento ? isoParaTexto(dados.dataNascimento) : '—'],
    ['Celular', dados.celular ? mascararCelular(dados.celular) : '—'],
    ['Posições', textoDasPosicoes(perfil)],
    ['Pé', pe?.rotulo ?? '—'],
  ]
  return (
    <dl className="perfil__dados">
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo} className="perfil__linha">
          <dt>{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  )
}

const rotuloDaPosicao = (valor: string) => POSICOES.find((posicao) => posicao.valor === valor)?.rotulo ?? valor

/** "Meia · Atacante": a principal primeiro e, se houver, a secundária. */
function textoDasPosicoes({ posicoes }: PerfilDaApi) {
  if (!posicoes?.principal) return '—'
  return [posicoes.principal, posicoes.secundaria].filter(Boolean).map((valor) => rotuloDaPosicao(valor!)).join(' · ')
}
