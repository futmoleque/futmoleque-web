import { Link, Navigate } from 'react-router'
import Hero from '../componentes/Hero.tsx'
import { passoPendente } from '../cadastro/passos.ts'
import { convitePendente } from '../jogos/convitePendente.ts'
import { usePerfil } from '../sessao/sessao.ts'
import InicioDoJogador from './InicioDoJogador.tsx'

const passos = [
  { selo: 'Grupo', titulo: 'Monte o grupo', texto: 'Crie o grupo e mande o código de convite.' },
  { selo: 'Jogo', titulo: 'Marque o jogo', texto: 'Cada um confirma presença no app.' },
  { selo: 'Pós-jogo', titulo: 'Lance os números', texto: 'Gols e assistências de cada jogador.' },
  { selo: 'Votação', titulo: 'Eleja o melhor', texto: 'Votação de 24 h e ranking do grupo.' },
]

/**
 * Logado: o início do jogador, ou o cadastro enquanto ele estiver incompleto. Sem sessão: a apresentação em uma tela só, com o hero à esquerda
 * e o painel "Como funciona" à direita (embaixo no celular).
 */
export default function Inicio() {
  const perfil = usePerfil()

  if (perfil.isPending) return <p className="carregando">Carregando...</p>
  if (perfil.data) {
    if (!perfil.data.cadastroCompleto) return <Navigate to={passoPendente(perfil.data)!} replace />
    // Convite aberto antes do login ou do cadastro: leva a ele (a tela do convite apaga o código guardado).
    const convite = convitePendente()
    if (convite) return <Navigate to={`/convite/${convite}`} replace />
    return <InicioDoJogador perfil={perfil.data} />
  }

  return (
    <section className="hero inicio">
      <div className="conteudo inicio__grade">
        <Hero
          nivel="h1"
          pilula="Pelada organizada"
          titulo={
            <>
              Sua pelada, do convite ao <em>ranking</em>.
            </>
          }
          texto={
            <>
              Grupo, jogos, presença, <b>gols e assistências</b> e o <b>melhor da partida</b> em um só lugar.
            </>
          }
          acoes={
            <>
              <Link to="/cadastro" className="botao">
                Criar conta grátis
              </Link>
              <Link to="/entrar" className="botao botao--contorno">
                Já tenho conta
              </Link>
            </>
          }
          metadados={[
            ['Grupo', 'por código'],
            ['Presença', 'no app'],
            ['Votação', '24 h'],
            ['Custo', 'grátis'],
          ]}
        />
        <section className="painel" aria-labelledby="como-funciona">
          <span className="eyebrow eyebrow--claro">Como funciona</span>
          <h2 id="como-funciona" className="painel__titulo">
            Quatro passos por pelada
          </h2>
          <ol className="passos">
            {passos.map((passo, indice) => (
              <li key={passo.titulo} className="passos__item">
                <span className="passo">{indice + 1}</span>
                <div className="passos__texto">
                  <h3>{passo.titulo}</h3>
                  <p>{passo.texto}</p>
                </div>
                <span className={indice === 3 ? 'selo selo--lilas' : 'selo'}>{passo.selo}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </section>
  )
}
