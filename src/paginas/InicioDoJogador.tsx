import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import type { Perfil } from '../api/cliente.ts'

/** Início de quem está logado: a saudação e, logo abaixo, a cartinha. Os grupos e jogos entram aqui. */
export default function InicioDoJogador({ perfil }: { perfil: Perfil }) {
  return (
    <section className="hero ola">
      <div className="conteudo ola__corpo">
        <h1 className="hero__titulo ola__titulo">
          Olá, <em>craque</em>!
        </h1>
        <CartinhaDoJogador perfil={perfil} />
      </div>
    </section>
  )
}
