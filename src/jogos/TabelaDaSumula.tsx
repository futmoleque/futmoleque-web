import Icone from '../componentes/Icone.tsx'
import Avatar from './Avatar.tsx'
import NomeDoJogador from './NomeDoJogador.tsx'
import { ESTATISTICAS, type LinhaDaSumula } from './sumula.ts'
import { agruparPorTime } from './times.ts'

type Props = {
  linhas: LinhaDaSumula[]
  /** Depois do jogo: a coluna de quem já avaliou. */
  comAvaliacao?: boolean
  /** De quem dá para corrigir os números (todos, para os admins; o próprio, para o jogador): tocar no nome abre a correção. */
  podeCorrigir?: (usuarioId: string) => boolean
  aoCorrigir?: (usuarioId: string) => void
}

/** Os números de cada jogador na partida, por time quando há times. */
export default function TabelaDaSumula({ linhas, comAvaliacao = false, podeCorrigir = () => false, aoCorrigir }: Props) {
  const colunas = ESTATISTICAS.length + (comAvaliacao ? 2 : 1)
  return (
    <table className="tabela-da-sumula">
      <thead>
        <tr>
          <th scope="col">Jogador</th>
          {ESTATISTICAS.map((coluna) => (
            <th key={coluna.chave} scope="col">
              <abbr title={coluna.titulo}>{coluna.curto}</abbr>
            </th>
          ))}
          {comAvaliacao && (
            <th scope="col">
              <abbr title="Já avaliou">Aval.</abbr>
            </th>
          )}
        </tr>
      </thead>
      {(agruparPorTime(linhas) ?? [{ titulo: '', itens: linhas }]).map((grupo) => (
        <tbody key={grupo.titulo}>
          {grupo.titulo && (
            <tr>
              <th colSpan={colunas} scope="rowgroup" className="tabela-da-sumula__time">
                {grupo.titulo}
              </th>
            </tr>
          )}
          {grupo.itens.map((linha) => (
            <tr key={linha.usuarioId}>
              <th scope="row">
                {podeCorrigir(linha.usuarioId) ? (
                  <button type="button" className="tabela-da-sumula__jogador" aria-label={`Corrigir ${linha.nome}`} onClick={() => aoCorrigir?.(linha.usuarioId)}>
                    <Jogador linha={linha} />
                  </button>
                ) : (
                  <span className="tabela-da-sumula__jogador">
                    <Jogador linha={linha} />
                  </span>
                )}
              </th>
              {ESTATISTICAS.map((coluna) => (
                <td key={coluna.chave}>{linha[coluna.chave]}</td>
              ))}
              {comAvaliacao && (
                <td>
                  <Avaliou linha={linha} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  )
}

/** Quem não tem conta não avalia: fica com o traço. */
function Avaliou({ linha }: { linha: LinhaDaSumula }) {
  if (linha.semConta)
    return (
      <span role="img" aria-label="Não avalia: sem conta">
        –
      </span>
    )
  return (
    <span className={linha.avaliou ? 'avaliou avaliou--sim' : 'avaliou'} role="img" aria-label={linha.avaliou ? 'Já avaliou' : 'Ainda não avaliou'}>
      {linha.avaliou && <Icone nome="visto" />}
    </span>
  )
}

function Jogador({ linha }: { linha: LinhaDaSumula }) {
  return (
    <>
      <Avatar usuarioId={linha.usuarioId} nome={linha.nome} foto={linha.fotoAtualizadaEm} posicao={linha.posicao} />
      <NomeDoJogador jogador={linha} />
    </>
  )
}
