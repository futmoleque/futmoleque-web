import { Link } from 'react-router'
import { nomeDeExibicao, type Perfil } from '../api/cliente.ts'
import type { ChaveDoAtributo } from '../cadastro/passos.ts'
import { notaGeral } from '../cartinha/notas.ts'
import { useMeusTotais } from './api.ts'
import AtributosEmLinha from './AtributosEmLinha.tsx'
import CartaDaHome from './CartaDaHome.tsx'
import { contarJogos } from './formato.ts'
import TotaisDoJogo from './TotaisDoJogo.tsx'

/** Os 5 atributos da faixa (o modelo mostra estes; os 7 ficam no perfil). */
const NA_FAIXA: ChaveDoAtributo[] = ['velocidade', 'chute', 'passe', 'fisico', 'defesa']

/** Painel do jogador na home: a carta (com os prêmios que ainda valem), o anel dourado com a nota geral, 5 atributos, "Ver perfil completo" e os números de todos os jogos. No celular vira a faixa do topo. */
export default function PainelDoJogador({ perfil }: { perfil: Perfil }) {
  const posicao = perfil.posicoes?.principal
  const geral = notaGeral(perfil.atributos, posicao)
  return (
    <aside className="painel-jogador" aria-label={`Jogador ${nomeDeExibicao(perfil)}`}>
      <CartaDaHome perfil={perfil} />
      <div className="painel-jogador__dados">
        <AnelDaNota nota={geral} />
        <AtributosEmLinha perfil={perfil} chaves={NA_FAIXA} />
        <Link to="/perfil" className="botao botao--dourado painel-jogador__perfil">
          Ver perfil completo
        </Link>
      </div>
      <MeusTotais />
    </aside>
  )
}

/** A soma dos meus números em todos os jogos que já terminaram. */
function MeusTotais() {
  const totais = useMeusTotais().data
  return (
    <div className="painel-jogador__totais">
      <h2>
        Seus números {totais && <small>· {contarJogos(totais.partidas)}</small>}
      </h2>
      <TotaisDoJogo rotulo="Seus números em todos os jogos" valores={totais?.estatisticas} />
    </div>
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
