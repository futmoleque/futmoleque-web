import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { nomeDeExibicao, type Perfil as PerfilDaApi } from '../api/cliente.ts'
import { PES, POSICOES } from '../cadastro/passos.ts'
import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import PainelDeAtributos from '../cartinha/PainelDeAtributos.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'

/**
 * Perfil (só com sessão e cadastro completo, pela trava): à esquerda a cartinha, na cor da categoria;
 * no meio os dados da conta; à direita os atributos (radar e barras). "Editar cadastro" refaz os 4 passos.
 */
export default function Perfil() {
  const perfil = usePerfilLogado()

  return (
    <div className="conteudo perfil">
      <aside className="perfil__lado">
        <CartinhaDoJogador perfil={perfil} />
        <div className="perfil__ola">
          <h1>Fala, {nomeDeExibicao(perfil)}!</h1>
          <p>Seu perfil de jogador, conquistas e evolução em campo.</p>
        </div>
      </aside>
      <DadosDaConta perfil={perfil} />
      <PainelDeAtributos perfil={perfil} />
    </div>
  )
}

function DadosDaConta({ perfil }: { perfil: PerfilDaApi }) {
  const dados = perfil.dados
  const pe = PES.find((opcao) => opcao.valor === perfil.peDominante)
  return (
    <section className="cartao perfil__painel" aria-labelledby="titulo-meu-perfil">
      <header className="perfil__cabeca">
        <div className="cartao__cabeca">
          <span className="eyebrow">Sua conta</span>
          <h2 id="titulo-meu-perfil">Meu perfil</h2>
        </div>
        <Link to="/cadastro/dados" className="botao botao--pequeno">
          Editar cadastro
        </Link>
      </header>
      <dl className="perfil__dados">
        <Dado rotulo="Nome completo">{dados?.nome ?? '—'}</Dado>
        <Dado rotulo="Apelido">{dados?.apelido ?? '—'}</Dado>
        <Dado rotulo="E-mail" largo>
          {perfil.email} <span className="selo selo--verde">Confirmado ✓</span>
        </Dado>
        <Dado rotulo="Cidade" largo>
          {dados?.cidade ? `${dados.cidade} / ${dados.uf}` : '—'}
        </Dado>
        <Dado rotulo="Pé dominante">{pe?.rotulo ?? '—'}</Dado>
        <Dado rotulo="Posição">{textoDasPosicoes(perfil)}</Dado>
        <Dado rotulo="Última nota em jogo" largo>
          <span className="perfil__sem-jogos">Sem partidas ainda</span>
        </Dado>
      </dl>
    </section>
  )
}

function Dado({ rotulo, largo, children }: { rotulo: string; largo?: boolean; children: ReactNode }) {
  return (
    <div className={largo ? 'perfil__dado perfil__dado--largo' : 'perfil__dado'}>
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  )
}

const rotuloDaPosicao = (valor: string) => {
  const posicao = POSICOES.find((opcao) => opcao.valor === valor)
  return posicao ? `${posicao.rotulo} (${valor})` : valor
}

/** "Volante (VOL) · Meia (MEI)": a principal e, se houver, a secundária. */
function textoDasPosicoes({ posicoes }: PerfilDaApi) {
  if (!posicoes?.principal) return '—'
  return [posicoes.principal, posicoes.secundaria].filter(Boolean).map((valor) => rotuloDaPosicao(valor!)).join(' · ')
}
