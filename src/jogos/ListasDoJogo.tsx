import { useNotificar } from '../componentes/notificacoes.ts'
import { useAjustarPresenca, type JogadorNoJogo, type Jogo } from './api.ts'
import { avisoDeErro, ORIGENS, rotuloDaPosicao, separarJogadores } from './detalhes.ts'

type Ajuste = (jogador: JogadorNoJogo, resposta: 'vou' | 'naoVou') => void

type Props = { jogo: Jogo; podeAjustar: boolean }

/** Confirmados, Na espera, Não vão e Sem resposta. O organizador ajusta a presença de cada um na própria linha. */
export default function ListasDoJogo({ jogo, podeAjustar }: Props) {
  const grupos = separarJogadores(jogo.jogadores)
  const ajustar = useAjustarPresenca(jogo.id)
  const notificar = useNotificar()

  const aoAjustar: Ajuste = (jogador, resposta) =>
    ajustar.mutate({ usuarioId: jogador.id, resposta }, { onError: (erro) => notificar(avisoDeErro('Não deu para ajustar a presença', erro)) })

  const listas = [
    { titulo: 'Confirmados', contagem: `${grupos.confirmados.length} de ${jogo.dados.vagas} vagas`, jogadores: grupos.confirmados, vazia: 'Ninguém confirmou ainda.' },
    { titulo: 'Na espera', contagem: String(grupos.espera.length), jogadores: grupos.espera, vazia: 'Ninguém na espera.' },
    { titulo: 'Não vão', contagem: String(grupos.naoVao.length), jogadores: grupos.naoVao, vazia: 'Ninguém avisou que não vai.' },
    { titulo: 'Sem resposta', contagem: String(grupos.semResposta.length), jogadores: grupos.semResposta, vazia: 'Todo mundo respondeu.' },
  ]

  return (
    <div className="listas-do-jogo">
      {listas.map((lista) => (
        <section key={lista.titulo} className="cartao lista-do-jogo" aria-label={lista.titulo}>
          <header className="lista-do-jogo__cabeca">
            <h2>{lista.titulo}</h2>
            <span className="selo selo--escuro">{lista.contagem}</span>
          </header>
          {lista.jogadores.length === 0 ? (
            <p className="lista-do-jogo__vazia">{lista.vazia}</p>
          ) : (
            <ul className="lista-do-jogo__itens">
              {lista.jogadores.map((jogador) => (
                <LinhaDoJogador key={jogador.id} jogador={jogador} aoAjustar={podeAjustar ? aoAjustar : undefined} ocupado={ajustar.isPending} />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  )
}

type PropsDaLinha = { jogador: JogadorNoJogo; aoAjustar?: Ajuste; ocupado: boolean }

function LinhaDoJogador({ jogador, aoAjustar, ocupado }: PropsDaLinha) {
  const origem = ORIGENS[jogador.origem]
  return (
    <li className="jogador-no-jogo">
      <span className="jogador-no-jogo__inicial" aria-hidden="true">
        {jogador.nome.charAt(0)}
      </span>
      <div className="jogador-no-jogo__nome">
        <strong>
          {jogador.posicaoNaEspera ? `${jogador.posicaoNaEspera}º · ` : ''}
          {jogador.nome}
        </strong>
        <small>{rotuloDaPosicao(jogador.posicao)}</small>
      </div>
      <span className={`selo selo--${origem.tom}`}>{origem.texto}</span>
      {aoAjustar && (
        <div className="jogador-no-jogo__ajuste">
          <button type="button" className="botao botao--pequeno botao--contorno" aria-pressed={jogador.resposta === 'vou'} aria-label={`${jogador.nome} vai`} disabled={ocupado} onClick={() => aoAjustar(jogador, 'vou')}>
            Vou
          </button>
          <button type="button" className="botao botao--pequeno botao--contorno" aria-pressed={jogador.resposta === 'naoVou'} aria-label={`${jogador.nome} não vai`} disabled={ocupado} onClick={() => aoAjustar(jogador, 'naoVou')}>
            Não vou
          </button>
        </div>
      )}
    </li>
  )
}
