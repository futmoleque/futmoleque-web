import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import PainelDeAtributos from '../cartinha/PainelDeAtributos.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'

/** Minha Cartinha (barra de baixo no celular): a cartinha com os atributos ao lado (abaixo, no celular). */
export default function MinhaCartinha() {
  const perfil = usePerfilLogado()
  return (
    <section className="hero ola">
      <div className="conteudo ola__corpo">
        <h1 className="hero__titulo ola__titulo">
          Minha <em>cartinha</em>
        </h1>
        <div className="ola__jogador">
          <CartinhaDoJogador perfil={perfil} />
          <PainelDeAtributos perfil={perfil} />
        </div>
      </div>
    </section>
  )
}
