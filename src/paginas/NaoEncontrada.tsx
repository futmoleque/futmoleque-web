import { Link } from 'react-router'
import Cartao from '../componentes/Cartao.tsx'

export default function NaoEncontrada() {
  return (
    <div className="conteudo pagina pagina--estreita">
      <Cartao eyebrow="Erro 404" titulo="Página não encontrada">
        <p>Esse lance saiu pela linha de fundo.</p>
        <Link className="botao" to="/">
          Voltar ao início
        </Link>
      </Cartao>
    </div>
  )
}
