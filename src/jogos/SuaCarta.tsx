import CartinhaDoJogador from '../cartinha/CartinhaDoJogador.tsx'
import { usePerfilLogado } from '../sessao/sessao.ts'
import { useEstatisticas, useMeusTotais, type Jogo } from './api.ts'
import AtributosEmLinha from './AtributosEmLinha.tsx'
import { contarJogos } from './formato.ts'
import TotaisDoJogo from './TotaisDoJogo.tsx'
import type { Valores } from './sumula.ts'

type Props = { onde: string; valores?: Record<keyof Valores, number | string> }

/** Fim da página do mensal e do jogo: a minha carta, os atributos e os meus números só dali. */
function SuaCarta({ onde, valores }: Props) {
  const perfil = usePerfilLogado()
  return (
    <section className="bloco sua-carta" aria-labelledby="titulo-sua-carta">
      <h2 id="titulo-sua-carta" className="titulo-do-bloco">
        Sua carta <small>· {onde}</small>
      </h2>
      <div className="sua-carta__corpo">
        <CartinhaDoJogador perfil={perfil} />
        <TotaisDoJogo rotulo={`Seus números ${onde}`} valores={valores} />
        <AtributosEmLinha perfil={perfil} />
      </div>
    </section>
  )
}

/** Os números de todos os jogos do mensal, com os extras. */
export function SuaCartaNoMensal({ mensalId }: { mensalId: string }) {
  const totais = useMeusTotais(mensalId).data
  return <SuaCarta onde={totais ? `neste mensal, ${contarJogos(totais.partidas)}` : 'neste mensal'} valores={totais?.estatisticas} />
}

/** Jogo de um mensal (da semana ou extra): a soma do mensal. Avulso solto: só este jogo, para quem está dentro. */
export function SuaCartaNoJogo({ jogo }: { jogo: Jogo }) {
  if (jogo.mensalId) return <SuaCartaNoMensal mensalId={jogo.mensalId} />
  return <SuaCartaNoAvulso jogo={jogo} />
}

function SuaCartaNoAvulso({ jogo }: { jogo: Jogo }) {
  const eu = usePerfilLogado().id
  const presenca = jogo.minhaPresenca
  const dentro = presenca?.resposta === 'vou' && presenca.posicaoNaEspera === null
  const sumula = useEstatisticas(jogo.id, dentro).data
  if (!dentro) return null
  return <SuaCarta onde="neste jogo" valores={sumula && (sumula.find(({ usuarioId }) => usuarioId === eu) ?? { gols: 0, assistencias: 0, defesas: 0, desarmes: 0 })} />
}
