import Icone from '../componentes/Icone.tsx'
import { useEstatisticas, type Jogo } from './api.ts'
import { rotuloDaPosicao } from './detalhes.ts'
import EstadoDaLista from './EstadoDaLista.tsx'
import type { EstadoDoRelogio } from './relogio.ts'
import { ESTATISTICAS, valoresDe } from './sumula.ts'
import SumulaAoVivo from './SumulaAoVivo.tsx'
import TotaisDoJogo from './TotaisDoJogo.tsx'

type Props = { jogo: Jogo; relogio: EstadoDoRelogio }

/**
 * Aba Estatísticas. Antes do início (ou cancelado), o vazio. Depois, para os admins até a publicação do ranking,
 * a súmula ao vivo com os contadores; para os outros (e depois da publicação), a súmula só para ler.
 */
export default function EstatisticasDoJogo({ jogo, relogio }: Props) {
  const comecou = relogio.fase === 'aoVivo' || relogio.fase === 'encerrado'
  const estatisticas = useEstatisticas(jogo.id, comecou)

  if (!comecou) return <AntesDoJogo />
  if (jogo.souAdministrador && jogo.avaliacao?.fase !== 'publicada')
    return <SumulaAoVivo jogo={jogo} aoVivo={relogio.fase === 'aoVivo'} consulta={estatisticas} />

  const linhas = estatisticas.data ?? []
  return (
    <section className="cartao estatisticas-do-jogo" aria-label="Estatísticas">
      <EstadoDaLista consulta={estatisticas} vazia={!linhas.length} marca="bola" ajuda="Nenhuma estatística lançada ainda.">
        <TotaisDoJogo linhas={linhas.map(valoresDe)} />
        <div className="estatisticas-do-jogo__rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Jogador</th>
                {ESTATISTICAS.map((coluna) => (
                  <th key={coluna.chave} scope="col">
                    <abbr title={coluna.titulo}>{coluna.curto}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha) => (
                <tr key={linha.usuarioId}>
                  <th scope="row">
                    <strong>{linha.nome}</strong>
                    <small>{rotuloDaPosicao(linha.posicao)}</small>
                  </th>
                  {ESTATISTICAS.map((coluna) => (
                    <td key={coluna.chave}>{linha[coluna.chave]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </EstadoDaLista>
    </section>
  )
}

function AntesDoJogo() {
  return (
    <section className="cartao estatisticas-do-jogo" aria-label="Estatísticas">
      <div className="estado-da-lista estado-da-lista--vazia">
        <Icone nome="bola" className="estado-da-lista__marca" />
        <p>As estatísticas aparecem quando a bola rolar: gols, assistências, defesas e desarmes de cada jogador.</p>
        <span className="selo selo--escuro">Antes do jogo</span>
      </div>
    </section>
  )
}
