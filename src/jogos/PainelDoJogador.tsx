import { Link } from 'react-router'
import { nomeDeExibicao, type Perfil } from '../api/cliente.ts'
import { notaDoAtributo, notaGeral, pontosDos } from '../cartinha/notas.ts'
import CartaDaHome from './CartaDaHome.tsx'

/** Os 5 atributos da faixa (o modelo mostra estes; os 7 ficam no perfil). */
const NA_FAIXA = ['velocidade', 'chute', 'passe', 'fisico', 'defesa']

/** Painel do jogador na home: a carta (com os prêmios que ainda valem), o anel dourado com a nota geral, 5 atributos e "Ver perfil completo". No celular vira a faixa do topo. */
export default function PainelDoJogador({ perfil }: { perfil: Perfil }) {
  const posicao = perfil.posicoes?.principal
  const geral = notaGeral(perfil.atributos, posicao)
  const todos = pontosDos(perfil.atributos, posicao)
  const atributos = NA_FAIXA.map((chave) => todos.find((atributo) => atributo.chave === chave)!)
  return (
    <aside className="painel-jogador" aria-label={`Jogador ${nomeDeExibicao(perfil)}`}>
      <CartaDaHome perfil={perfil} />
      <div className="painel-jogador__dados">
        <AnelDaNota nota={geral} />
        <ul className="painel-jogador__atributos">
          {atributos.map(({ chave, sigla, rotulo, pontos }) => (
            <li key={chave} title={rotulo}>
              <b>{notaDoAtributo(pontos, chave, posicao)}</b>
              <span>{sigla}</span>
            </li>
          ))}
        </ul>
        <Link to="/perfil" className="botao botao--dourado painel-jogador__perfil">
          Ver perfil completo
        </Link>
      </div>
    </aside>
  )
}

/** Anel dourado que enche até a nota (de 0 a 99), com o número no meio. */
function AnelDaNota({ nota }: { nota: number }) {
  const raio = 42
  const volta = 2 * Math.PI * raio
  return (
    <div className="anel-da-nota" role="img" aria-label={`Nota geral ${nota}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="anel-da-nota__trilho" cx="50" cy="50" r={raio} />
        <circle className="anel-da-nota__valor" cx="50" cy="50" r={raio} strokeDasharray={`${(volta * nota) / 99} ${volta}`} />
      </svg>
      <span className="anel-da-nota__numero">
        {nota}
        <small>Geral</small>
      </span>
    </div>
  )
}
