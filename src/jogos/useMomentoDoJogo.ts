import { useEffect, useRef } from 'react'
import { useAgora } from '../componentes/useAgora.ts'
import { useAtualizarJogos, useAvaliacao, type Jogo } from './api.ts'
import { momentoDoJogo, type JogoNoMomento, type Momento } from './momento.ts'

/**
 * O momento do jogo, andando sozinho. Quando o jogo acaba ou o prazo do lançamento ou da votação vence com a tela aberta, busca tudo
 * de novo (e a cada minuto, até a API virar a fase).
 */
export function useMomentoDoJogo(jogo: JogoNoMomento): Momento {
  const agora = useAgora(jogo.inicio, jogo.fim, jogo.avaliacao.votacaoAbreEm, jogo.avaliacao.terminaEm)
  const aoAbrir = useRef(agora)
  const momento = momentoDoJogo(jogo, agora)
  const venceu = momento.tipo === 'terminado' || ('falta' in momento && momento.falta === 0)
  const atualizar = useAtualizarJogos()

  useEffect(() => {
    if (venceu && agora !== aoAbrir.current) void atualizar()
  }, [venceu, agora, atualizar])

  return momento
}

/** O mesmo, para a página do jogo: se eu joguei e se já avaliei vêm da avaliação (na home, o resumo já traz). */
export function useMomentoDaPagina(jogo: Jogo): Momento {
  const avaliacao = useAvaliacao(jogo.id, jogo.avaliacao.fase === 'aberta').data
  return useMomentoDoJogo({ ...jogo, souParticipante: avaliacao?.souParticipante ?? false, jaAvaliei: avaliacao?.jaAvaliei ?? false })
}
