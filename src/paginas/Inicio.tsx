import { Link } from 'react-router'
import Hero from '../componentes/Hero.tsx'
import { usePerfil } from '../sessao/sessao.ts'

const passos = [
  { selo: 'Grupo', titulo: 'Monte o grupo', texto: 'Crie o grupo e mande o código de convite para a turma.' },
  { selo: 'Jogo', titulo: 'Marque o jogo', texto: 'Cada um confirma presença e você sabe quem vem.' },
  { selo: 'Pós-jogo', titulo: 'Lance os números', texto: 'Gols e assistências de cada jogador, logo depois da partida.' },
  { selo: 'Votação', titulo: 'Eleja o melhor', texto: 'Votação de 24 h para o melhor da partida e ranking do grupo.' },
]

export default function Inicio() {
  const logado = Boolean(usePerfil().data)

  return (
    <>
      <Hero
        principal
        className="inicio__hero"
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
          logado ? (
            <Link to="/perfil" className="botao">
              Abrir meu perfil
            </Link>
          ) : (
            <>
              <Link to="/cadastro" className="botao">
                Criar conta grátis
              </Link>
              <Link to="/entrar" className="botao botao--contorno">
                Já tenho conta
              </Link>
            </>
          )
        }
        metadados={[
          ['Grupo', 'por código'],
          ['Presença', 'no app'],
          ['Votação', '24 h'],
          ['Custo', 'grátis'],
        ]}
      />
      <section className="conteudo secao">
        <header className="secao__cabeca">
          <span className="eyebrow">Como funciona</span>
          <h2>Quatro passos por pelada</h2>
        </header>
        <ol className="passos">
          {passos.map((passo, indice) => (
            <li key={passo.titulo}>
              <article className="cartao">
                <div className="passos__topo">
                  <span className="passo">{indice + 1}</span>
                  <span className={indice === 3 ? 'selo selo--lilas' : 'selo'}>{passo.selo}</span>
                </div>
                <h3>{passo.titulo}</h3>
                <p>{passo.texto}</p>
              </article>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
