import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'
import { useEstatisticas, useMeusTotais, type Jogo } from './api.ts'
import { contarJogos } from './formato.ts'
import TotaisDoJogo from './TotaisDoJogo.tsx'

const ZERADOS = { gols: 0, assistencias: 0, defesas: 0, desarmes: 0 }

/** Na página do mensal, embaixo do jogo e da cartinha: os meus números nele, com os extras. */
export function SeusNumerosNoMensal({ mensalId }: { mensalId: string }) {
  const totais = useMeusTotais(mensalId).data
  const onde = totais ? `neste mensal, ${contarJogos(totais.partidas)}` : 'neste mensal'
  return (
    <div className="jogo-da-vez__numeros">
      <h3 className="titulo-do-bloco">
        Seus números <small>· {onde}</small>
      </h3>
      <TotaisDoJogo rotulo={`Seus números ${onde}`} valores={totais?.estatisticas} />
    </div>
  )
}

/** No alto do avulso solto, para quem está dentro: a minha carta e os números só deste jogo. Nos jogos de um mensal, ela fica na página do mensal. */
export function SuaCartaNoAvulso({ jogo }: { jogo: Jogo }) {
  const perfil = usePerfilLogado()
  const presenca = jogo.minhaPresenca
  const visivel = !jogo.mensalId && presenca?.resposta === 'vou' && presenca.posicaoNaEspera === null
  const sumula = useEstatisticas(jogo.id, visivel).data
  if (!visivel) return null
  return (
    <section className="bloco sua-carta" aria-labelledby="titulo-sua-carta">
      <h2 id="titulo-sua-carta" className="titulo-do-bloco">
        Sua carta <small>· neste jogo</small>
      </h2>
      <div className="sua-carta__corpo">
        <CartinhaDoJogador perfil={perfil} />
        <TotaisDoJogo rotulo="Seus números neste jogo" valores={sumula && (sumula.find(({ usuarioId }) => usuarioId === perfil.id) ?? ZERADOS)} />
      </div>
    </section>
  )
}
