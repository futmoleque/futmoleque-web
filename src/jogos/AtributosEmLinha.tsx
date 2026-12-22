import type { Perfil } from '../api/cliente.ts'
import type { ChaveDoAtributo } from '../cadastro/passos.ts'
import { notaDoAtributo, pontosDos } from '../cartinha/notas.ts'

/** As notas dos atributos lado a lado: todos ou só os pedidos, nessa ordem. */
export default function AtributosEmLinha({ perfil, chaves }: { perfil: Perfil; chaves?: ChaveDoAtributo[] }) {
  const posicao = perfil.posicoes?.principal
  const todos = pontosDos(perfil.atributos, posicao)
  const atributos = chaves?.map((chave) => todos.find((atributo) => atributo.chave === chave)!) ?? todos
  return (
    <ul className="atributos-em-linha" aria-label="Atributos">
      {atributos.map(({ chave, sigla, rotulo, pontos }) => (
        <li key={chave} title={rotulo}>
          <b>{notaDoAtributo(pontos, chave, posicao)}</b>
          <span>{sigla}</span>
        </li>
      ))}
    </ul>
  )
}
