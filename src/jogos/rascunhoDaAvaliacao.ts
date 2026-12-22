import { useState } from 'react'
import type { Avaliacao, CorpoDaAvaliacao, ParticipanteDaAvaliacao } from './api.ts'
import { valoresDe, type Valores } from './sumula.ts'

export type Notas = Record<string, number>
export type Experiencia = { positiva: boolean | null; comentario: string }
export type FormularioDaAvaliacao = { experiencia: Experiencia; estatisticas: Valores; notas: Notas }

/** Só o que eu mudei: o resto segue vindo da API (um admin pode ter corrigido a súmula nesse meio-tempo). */
export type Rascunho = { experiencia?: Partial<Experiencia>; estatisticas?: Partial<Valores>; notas?: Notas }

export const COMENTARIO_MAXIMO = 280

const SEM_NUMEROS: Valores = { gols: 0, assistencias: 0, defesas: 0, desarmes: 0 }

/** O que a API já guarda de mim, com o rascunho por cima. */
export function formularioDe({ minhaExperiencia, minhasEstatisticas, minhasNotas }: Avaliacao, rascunho: Rascunho): FormularioDaAvaliacao {
  return {
    experiencia: { positiva: minhaExperiencia?.positiva ?? null, comentario: minhaExperiencia?.comentario ?? '', ...rascunho.experiencia },
    estatisticas: { ...(minhasEstatisticas ? valoresDe(minhasEstatisticas) : SEM_NUMEROS), ...rascunho.estatisticas },
    notas: { ...Object.fromEntries(minhasNotas.map((nota) => [nota.usuarioId, Number(nota.estrelas)])), ...rascunho.notas },
  }
}

export const semNota = (outros: ParticipanteDaAvaliacao[], notas: Notas) => outros.filter((outro) => !notas[outro.usuarioId])

/** Corpo do PUT: só as notas dadas a quem segue na partida; quem organiza não manda experiência (a API recusa). */
export function corpoDaAvaliacao({ experiencia, estatisticas, notas }: FormularioDaAvaliacao, outros: ParticipanteDaAvaliacao[], souOrganizador: boolean): CorpoDaAvaliacao {
  const { positiva, comentario } = experiencia
  return {
    estatisticas,
    notas: outros.filter((outro) => notas[outro.usuarioId]).map((outro) => ({ usuarioId: outro.usuarioId, estrelas: notas[outro.usuarioId] })),
    ...(!souOrganizador && positiva !== null && { experiencia: { positiva, comentario: comentario.trim() || null } }),
  }
}

const chaveDo = (usuarioId: string, jogoId: string) => `futmoleque.avaliacao.${usuarioId}.${jogoId}`

function ler(chave: string): Rascunho {
  try {
    return (JSON.parse(sessionStorage.getItem(chave) ?? '{}') as Rascunho | null) ?? {}
  } catch {
    return {}
  }
}

/** Rascunho por usuário e jogo, no sessionStorage: sobrevive ao X e a recarregar, e não deixa notas secretas no aparelho. */
export function useRascunhoDaAvaliacao(usuarioId: string, jogoId: string) {
  const chave = chaveDo(usuarioId, jogoId)
  const [rascunho, setRascunho] = useState(() => ler(chave))

  function guardar(novo: Rascunho) {
    sessionStorage.setItem(chave, JSON.stringify(novo))
    setRascunho(novo)
  }

  return {
    rascunho,
    mudarExperiencia: (parte: Partial<Experiencia>) => guardar({ ...rascunho, experiencia: { ...rascunho.experiencia, ...parte } }),
    mudarEstatisticas: (parte: Partial<Valores>) => guardar({ ...rascunho, estatisticas: { ...rascunho.estatisticas, ...parte } }),
    darNota: (usuario: string, estrelas: number) => guardar({ ...rascunho, notas: { ...rascunho.notas, [usuario]: estrelas } }),
    tirarNotas: (usuarios: string[]) => guardar({ ...rascunho, notas: Object.fromEntries(Object.entries(rascunho.notas ?? {}).filter(([usuario]) => !usuarios.includes(usuario))) }),
    apagar: () => sessionStorage.removeItem(chave),
  }
}
