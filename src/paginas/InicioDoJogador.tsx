/** Início de quem está logado. Por enquanto só a saudação; os grupos e jogos entram aqui. */
export default function InicioDoJogador() {
  return (
    <section className="hero ola">
      <div className="conteudo ola__corpo">
        <h1 className="hero__titulo ola__titulo">
          Olá, <em>craque</em>!
        </h1>
      </div>
    </section>
  )
}
