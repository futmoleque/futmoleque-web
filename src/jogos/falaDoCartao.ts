import type { NomeDoIcone } from '../componentes/Icone.tsx'
import type { JogoResumo, MensalResumo } from './api.ts'
import { contagem, momentoDoJogo, type JogoNoMomento, type Momento } from './momento.ts'
import { MINIMO_DE_TIMES } from './times.ts'

/** O que o cartão diz agora. Sem `relogio`, o jogo está rolando (o cronômetro corre no cartão); sem `para`, o botão é só um estado. */
export type FalaDoCartao = {
  relogio?: string
  icone?: NomeDoIcone
  frase: string
  /** Vermelho: falta a minha avaliação. */
  urgente?: true
  botao: string
  para?: string
}

/** O relógio, a frase e o botão da ação da vez de cada momento do jogo. */
export function falaDoCartao({ id, souAdministrador, confirmados }: Pick<JogoResumo, 'id' | 'souAdministrador' | 'confirmados'>, momento: Momento): FalaDoCartao {
  const pagina = `/jogos/${id}`
  switch (momento.tipo) {
    case 'convite':
      return { relogio: contagem(momento.falta), frase: 'para o início do jogo', botao: 'Responder convite', para: pagina }
    case 'antes':
      return {
        relogio: contagem(momento.falta),
        frase: 'para o início do jogo',
        ...(souAdministrador && Number(confirmados) >= MINIMO_DE_TIMES
          ? { botao: 'Sortear times', para: `${pagina}/times` }
          : { botao: 'Ver jogadores', para: `${pagina}?aba=jogadores` }),
      }
    case 'aoVivo':
      return { frase: 'tempo de jogo', botao: souAdministrador ? 'Abrir súmula' : 'Acompanhar', para: `${pagina}?aba=estatisticas` }
    case 'lancamento':
      return {
        relogio: contagem(momento.falta),
        frase: 'para a votação abrir',
        ...(souAdministrador ? { botao: 'Lançar estatísticas', para: `${pagina}?aba=estatisticas` } : { botao: 'Aguardando a votação...' }),
      }
    case 'avaliar':
      return { relogio: contagem(momento.falta), frase: 'para avaliar os jogadores', urgente: true, botao: 'Avaliar jogadores', para: `${pagina}/avaliar` }
    case 'aguardando':
      return { relogio: contagem(momento.falta), frase: 'para sair o ranking', botao: 'Aguardando os votos...' }
    case 'encerrada':
      return {
        relogio: contagem(momento.falta),
        frase: 'para sair o ranking',
        ...(souAdministrador ? { botao: 'Publicar ranking', para: `${pagina}?aba=estatisticas` } : { botao: 'Aguardando o ranking...' }),
      }
    case 'publicado':
      return { relogio: 'Ranking publicado', icone: 'estrela', frase: 'veja quem foi o melhor em campo', botao: 'Ver resultados', para: `${pagina}/resultados` }
    case 'cancelado':
      return { relogio: 'Cancelado', icone: 'fechar', frase: 'este jogo não vai acontecer', botao: 'Ver jogo', para: pagina }
    case 'terminado':
      return { relogio: 'Encerrado', frase: 'jogo encerrado', botao: 'Ver jogo', para: pagina }
  }
}

/** Do mais urgente ao menos: rolando, avaliar, lançar e publicar (admin), resultados, aguardando e, por fim, os que ainda vão começar. */
function urgencia({ souAdministrador }: Pick<JogoResumo, 'souAdministrador'>, { tipo }: Momento) {
  if (tipo === 'encerrada' || tipo === 'lancamento') return souAdministrador ? 2 : 4
  return { aoVivo: 0, avaliar: 1, publicado: 3, aguardando: 4, convite: 5, antes: 5, terminado: 6, cancelado: 7 }[tipo]
}

type JogoNaFila = JogoNoMomento & Pick<JogoResumo, 'souAdministrador'>

/** Os jogos com o da vez na frente; no mesmo momento, o que começa antes. */
export const porUrgencia = <T extends JogoNaFila>(jogos: T[], agora: number) =>
  jogos
    .map((jogo) => ({ jogo, ordem: urgencia(jogo, momentoDoJogo(jogo, agora)) }))
    .sort((a, b) => a.ordem - b.ordem || Date.parse(a.jogo.inicio) - Date.parse(b.jogo.inicio))
    .map(({ jogo }) => jogo)

/** O jogo da vez de um mensal, só entre os fixos: os extras ficam em Avulsos. */
export function jogoDaVez({ id, proximoJogo }: Pick<MensalResumo, 'id' | 'proximoJogo'>, proximos: JogoResumo[], agora: number): JogoResumo | undefined {
  const fixos = [...proximos, ...(proximoJogo ? [proximoJogo] : [])].filter((jogo) => jogo.tipo === 'mensal' && jogo.mensalId === id)
  return porUrgencia(fixos, agora)[0]
}
