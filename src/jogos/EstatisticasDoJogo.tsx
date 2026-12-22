import Icone from '../componentes/Icone.tsx'
import { useEstatisticas } from './api.ts'
import { rotuloDaPosicao } from './detalhes.ts'
import EstadoDaLista from './EstadoDaLista.tsx'

const COLUNAS = [
  { chave: 'gols', titulo: 'Gols', curto: 'G' },
  { chave: 'assistencias', titulo: 'Assistências', curto: 'A' },
  { chave: 'defesas', titulo: 'Defesas', curto: 'DEF' },
  { chave: 'desarmes', titulo: 'Desarmes', curto: 'DES' },
] as const

type Props = { jogoId: string; comecou: boolean }

/** Aba Estatísticas: a súmula só para ler (gols, assistências, defesas e desarmes). Antes do início, o vazio. */
export default function EstatisticasDoJogo({ jogoId, comecou }: Props) {
  const estatisticas = useEstatisticas(jogoId, comecou)

  if (!comecou)
    return (
      <section className="cartao estatisticas-do-jogo" aria-label="Estatísticas">
        <div className="estado-da-lista estado-da-lista--vazia">
          <Icone nome="bola" className="estado-da-lista__marca" />
          <p>As estatísticas aparecem quando a bola rolar: gols, assistências, defesas e desarmes de cada jogador.</p>
          <span className="selo selo--escuro">Antes do jogo</span>
        </div>
      </section>
    )

  return (
    <section className="cartao estatisticas-do-jogo" aria-label="Estatísticas">
      <EstadoDaLista consulta={estatisticas} vazia={!estatisticas.data?.length} marca="bola" ajuda="Nenhuma estatística lançada ainda.">
        <div className="estatisticas-do-jogo__rolagem">
          <table className="tabela">
            <thead>
              <tr>
                <th scope="col">Jogador</th>
                {COLUNAS.map((coluna) => (
                  <th key={coluna.chave} scope="col">
                    <abbr title={coluna.titulo}>{coluna.curto}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {estatisticas.data?.map((linha) => (
                <tr key={linha.usuarioId}>
                  <th scope="row">
                    <strong>{linha.nome}</strong>
                    <small>{rotuloDaPosicao(linha.posicao)}</small>
                  </th>
                  {COLUNAS.map((coluna) => (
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
