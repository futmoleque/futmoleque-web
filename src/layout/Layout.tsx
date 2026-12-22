import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { usePerfil } from '../sessao/sessao.ts'
import Escudo from '../componentes/Escudo.tsx'
import Icone from '../componentes/Icone.tsx'
import AbasDosJogos from './AbasDosJogos.tsx'
import BarraInferior from './BarraInferior.tsx'
import { useRegistrarTelas, useVoltar } from './historico.ts'
import MenuDoUsuario from './MenuDoUsuario.tsx'
import { itensDoMenuLateral } from './itensDoMenuLateral.ts'
import MenuLateral from './MenuLateral.tsx'
import { ehTelaCheia, tituloDaTela } from './telas.ts'

/**
 * Topo de ponta a ponta: escudo e marca no canto esquerdo (levam ao início) e, no direito,
 * o menu do usuário (logado) ou Entrar e Criar conta. Com o cadastro completo, o topo ganha as abas
 * no centro (PC) e o celular ganha a barra de baixo.
 * Em toda tela menos o início há o Voltar: no PC ao lado da marca; no celular a seta no canto esquerdo,
 * com o título da tela no centro (o padrão da barra de navegação do iOS e do Android).
 * As telas cheias (jogo, avaliar, resultados...) têm o próprio X: ficam sem o Voltar, o rodapé e a barra de baixo.
 * Abaixo do escudo fica o menu lateral da área logada, que só aparece quando tiver itens.
 */
export default function Layout() {
  const perfil = usePerfil().data
  const comLateral = Boolean(perfil) && itensDoMenuLateral.length > 0
  const completo = Boolean(perfil?.cadastroCompleto)
  const caminho = useLocation().pathname
  const cheia = ehTelaCheia(caminho)
  const voltar = useVoltar()
  useRegistrarTelas()
  // O início é a primeira tela; no passo 1 do primeiro cadastro também não há para onde voltar (trava do cadastro).
  const comVoltar = !cheia && caminho !== '/' && !(caminho === '/cadastro/dados' && !completo)

  return (
    <div className={['layout', completo && 'layout--jogador', cheia && 'layout--cheio'].filter(Boolean).join(' ')}>
      <header className={comVoltar ? 'topo topo--interno' : 'topo'}>
        <div className="topo__barra">
          <div className="topo__esquerda">
            <Link to="/" className="marca">
              <Escudo className="marca__escudo" />
              FutMoleque
            </Link>
            {comVoltar && (
              <button type="button" className="voltar" aria-label="Voltar para a tela anterior" onClick={voltar}>
                <Icone nome="voltar" />
                <span className="voltar__texto">Voltar</span>
              </button>
            )}
          </div>
          {comVoltar && <span className="topo__titulo">{tituloDaTela(caminho)}</span>}
          {completo && <AbasDosJogos className="abas--topo" />}
          {perfil ? (
            <div className="topo__direita">
              <MenuDoUsuario perfil={perfil} />
            </div>
          ) : (
            <MenuPublico />
          )}
        </div>
      </header>
      <div className="corpo">
        {comLateral && <MenuLateral />}
        <main className="principal">
          <Outlet />
        </main>
      </div>
      {!cheia && <Rodape />}
      {completo && !cheia && <BarraInferior />}
    </div>
  )
}

function Rodape() {
  return (
    <footer className="rodape">
      <div className="rodape__barra">
        <span>
          <strong>FutMoleque</strong> · peladas organizadas
        </span>
        <span>Projeto de estudo · 2026</span>
      </div>
    </footer>
  )
}

function MenuPublico() {
  return (
    <nav className="menu">
      <NavLink to="/entrar" className="menu__link">
        Entrar
      </NavLink>
      <Link to="/cadastro" className="botao botao--pequeno">
        Criar conta
      </Link>
    </nav>
  )
}
