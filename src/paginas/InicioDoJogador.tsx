import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import PainelDeAtributos from '../cartinha/PainelDeAtributos.tsx'
import type { Perfil } from '../api/cliente.ts'

/** Início de quem está logado (cadastro completo): a saudação e, abaixo, a cartinha com os atributos ao lado. Os grupos e jogos entram aqui. */
export default function InicioDoJogador({ perfil }: { perfil: Perfil }) {
  return (
    <section className="hero ola">
      <div className="conteudo ola__corpo">
        <h1 className="hero__titulo ola__titulo">
          Olá, <em>craque</em>!
        </h1>
        <div className="ola__jogador">
          <CartinhaDoJogador perfil={perfil} />
          <PainelDeAtributos perfil={perfil} />
        </div>
      </div>
    </section>
  )
}
