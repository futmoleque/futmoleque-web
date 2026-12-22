import type { Perfil } from '../api/cliente.ts'
import CartaDePremio from '../cartinha/CartaDePremio.tsx'
import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import { informDe, type Premio } from '../cartinha/especiais.ts'
import { cartinhaDoPerfil, useFotoDoPerfil } from '../cartinha/foto.ts'
import { notaGeral } from '../cartinha/notas.ts'
import Icone from '../componentes/Icone.tsx'
import { useMinhaCarta, type CartaDoInicio } from './api.ts'
import { numerosDas, rotuloDoPremio, valorDoRanking } from './resultado.ts'

/** A carta da home: a do prêmio enquanto ele vale (7 dias ou até o próximo jogo), com o geral, a nota da partida e tudo o que ganhou embaixo; senão, a base. */
export default function CartaDaHome({ perfil }: { perfil: Perfil }) {
  const carta = useMinhaCarta().data
  return carta?.premios.length ? <CartaPremiada perfil={perfil} carta={carta} /> : <CartinhaDoJogador perfil={perfil} />
}

function CartaPremiada({ perfil, carta }: { perfil: Perfil; carta: CartaDoInicio }) {
  const foto = useFotoDoPerfil(perfil.cartinha.fotoAtualizadaEm).data
  const { nomeNaCarta, posicao } = cartinhaDoPerfil(perfil, foto)
  const [primeiro] = carta.premios
  const { titulo } = rotuloDoPremio(primeiro.premio)
  // Melhor do mês em dois mensais: escrito uma vez só.
  const premios = [...new Set(carta.premios.map(({ premio }) => premio))]
  return (
    <div className="carta-da-home">
      <CartaDePremio
        premio={tipoDaCarta(carta.tipo, perfil)}
        nome={nomeNaCarta}
        posicao={posicao}
        foto={foto}
        geral={notaGeral(perfil.atributos, posicao)}
        nota={carta.nota === null ? null : valorDoRanking('nota', carta.nota)}
        numeros={numerosDas(carta.estatisticas)}
        rodape={carta.tipo === 'inform' ? titulo : undefined}
      />
      <ul className="carta-da-home__premios" aria-label="O que você ganhou">
        {premios.map((premio) => {
          const rotulo = rotuloDoPremio(premio)
          return (
            <li key={premio}>
              <Icone nome={rotulo.icone} className="icone icone--mini" />
              {rotulo.titulo}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function tipoDaCarta(tipo: CartaDoInicio['tipo'], perfil: Perfil): Premio {
  if (tipo === 'mes') return 'mes'
  return tipo === 'bolaBucha' ? 'bucha' : informDe(perfil.cartinha.categoria)
}
