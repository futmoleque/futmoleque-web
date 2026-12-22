import Icone from '../componentes/Icone.tsx'
import Avatar from './Avatar.tsx'
import { ESTATISTICAS, type LinhaDaSumula } from './sumula.ts'

type Props = {
  linhas: LinhaDaSumula[]
  /** Depois do jogo: a coluna de quem já avaliou. */
  comAvaliacao?: boolean
  /** Só para admin, até publicar: tocar no nome abre a correção. */
  aoCorrigir?: (usuarioId: string) => void
}

/** Os números de cada jogador na partida. */
export default function TabelaDaSumula({ linhas, comAvaliacao = false, aoCorrigir }: Props) {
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
      <tbody>
        {linhas.map((linha) => (
          <tr key={linha.usuarioId}>
            <th scope="row">
              {aoCorrigir ? (
                <button type="button" className="tabela-da-sumula__jogador" aria-label={`Corrigir ${linha.nome}`} onClick={() => aoCorrigir(linha.usuarioId)}>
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
                <span className={linha.avaliou ? 'avaliou avaliou--sim' : 'avaliou'} role="img" aria-label={linha.avaliou ? 'Já avaliou' : 'Ainda não avaliou'}>
                  {linha.avaliou && <Icone nome="visto" />}
                </span>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Jogador({ linha }: { linha: LinhaDaSumula }) {
  return (
    <>
      <Avatar usuarioId={linha.usuarioId} nome={linha.nome} foto={linha.fotoAtualizadaEm} posicao={linha.posicao} />
      <span className="nome-do-jogador">
        <strong>{linha.nome}</strong>
        <small>{linha.nomeCompleto}</small>
      </span>
    </>
  )
}
