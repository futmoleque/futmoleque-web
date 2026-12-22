import type { UseMutationResult } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { ErroDaApi } from '../api/cliente.ts'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { BUSCA_MINIMA, useBuscarJogadores, type JogadorEncontrado } from './api.ts'
import { rotuloDaPosicao } from './detalhes.ts'

type Props = {
  /** Onde o jogador entra: muda os textos ("no jogo" ou "no mensal"). */
  destino: 'jogo' | 'mensal'
  /** POST de adicionar (no jogo ou no mensal), com o id do jogador. */
  adicionar: UseMutationResult<unknown, Error, string>
  /** Quem já está (o botão vira "Já está"). */
  jaEstao: string[]
  /** O link de convite, quando houver. */
  children?: ReactNode
  aoFechar: () => void
}

/** Painel Convidar (só admin): o link de convite e a busca por apelido ou nome, com Adicionar em cada resultado. */
export default function ConvidarJogadores({ destino, adicionar, jaEstao, children, aoFechar }: Props) {
  const [termo, setTermo] = useState('')
  const busca = useBuscarJogadores(useComAtraso(termo, 300))
  const [erro, setErro] = useState<string | null>(null)
  const notificar = useNotificar()
  const curta = termo.trim().length < BUSCA_MINIMA

  function adicionarJogador(jogador: JogadorEncontrado) {
    setErro(null)
    adicionar.mutate(jogador.usuarioId, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Jogador adicionado', mensagem: `${jogador.nome} entrou no ${destino}.` }),
      onError: (falha) => setErro(mensagemDoErro(falha)),
    })
  }

  return (
    <section className="cartao painel-lateral" aria-labelledby="titulo-convidar">
      <header className="painel-lateral__cabeca">
        <div>
          <span className="eyebrow">Convidar</span>
          <h2 id="titulo-convidar">Chame a galera</h2>
        </div>
        <button type="button" className="botao-texto painel-lateral__fechar" onClick={aoFechar}>
          Fechar
        </button>
      </header>
      {children}
      <label className="campo busca-de-jogadores">
        <span className="campo__rotulo">Buscar por apelido ou nome</span>
        <span className="busca-de-jogadores__campo">
          <Icone nome="busca" />
          <input type="search" value={termo} onChange={(evento) => setTermo(evento.target.value)} placeholder="Digite 3 letras ou mais" autoComplete="off" />
        </span>
      </label>
      {erro && (
        <p className="aviso aviso--erro" role="alert">
          {erro}
        </p>
      )}
      <ResultadosDaBusca curta={curta} busca={busca} jaEstao={jaEstao} ocupado={adicionar.isPending} aoAdicionar={adicionarJogador} />
    </section>
  )
}

type PropsDosResultados = {
  curta: boolean
  busca: ReturnType<typeof useBuscarJogadores>
  jaEstao: string[]
  ocupado: boolean
  aoAdicionar: (jogador: JogadorEncontrado) => void
}

function ResultadosDaBusca({ curta, busca, jaEstao, ocupado, aoAdicionar }: PropsDosResultados) {
  if (curta) return <p className="busca-de-jogadores__ajuda">A busca começa com 3 letras.</p>
  if (busca.isFetching && !busca.data) return <p className="busca-de-jogadores__ajuda">Buscando...</p>
  if (busca.isError) return <p className="busca-de-jogadores__ajuda">Não deu para buscar agora. Tente de novo.</p>
  if (!busca.data?.length) return <p className="busca-de-jogadores__ajuda">Ninguém com esse apelido ou nome.</p>
  return (
    <ul className="busca-de-jogadores__itens" aria-label="Resultados da busca">
      {busca.data.map((jogador) => {
        const jaEsta = jaEstao.includes(jogador.usuarioId)
        return (
          <li key={jogador.usuarioId} className="jogador-no-jogo">
            <span className="jogador-no-jogo__inicial" aria-hidden="true">
              {jogador.nome.charAt(0)}
            </span>
            <div className="jogador-no-jogo__nome">
              <strong>{jogador.nome}</strong>
              <small>
                {jogador.nomeCompleto} · {rotuloDaPosicao(jogador.posicao)}
              </small>
            </div>
            <button
              type="button"
              className="botao botao--pequeno botao--dourado"
              aria-label={jaEsta ? `${jogador.nome} já está` : `Adicionar ${jogador.nome}`}
              disabled={jaEsta || ocupado}
              onClick={() => aoAdicionar(jogador)}
            >
              {jaEsta ? 'Já está' : 'Adicionar'}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** O valor só muda depois de um tempo sem digitar (a busca não vai à API a cada letra). */
function useComAtraso(valor: string, ms: number) {
  const [atrasado, setAtrasado] = useState(valor)
  useEffect(() => {
    const espera = setTimeout(() => setAtrasado(valor), ms)
    return () => clearTimeout(espera)
  }, [valor, ms])
  return atrasado
}

function mensagemDoErro(erro: Error) {
  if (!(erro instanceof ErroDaApi)) return 'A API está fora do ar. Tente de novo.'
  if (erro.status === 403) return 'Só os admins adicionam jogadores.'
  if (erro.status === 409) return 'Não dá mais para adicionar: o jogo já terminou ou foi cancelado.'
  return erro.message
}
