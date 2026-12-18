import { Link } from 'react-router'

export default function NaoEncontrada() {
  return (
    <section className="cartao">
      <h1>Página não encontrada</h1>
      <p>
        <Link to="/">Voltar ao início</Link>
      </p>
    </section>
  )
}
