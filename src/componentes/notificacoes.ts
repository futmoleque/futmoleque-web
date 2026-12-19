import { createContext, useContext } from 'react'

export type Notificacao = { tipo: 'sucesso' | 'erro'; titulo: string; mensagem: string }

export const ContextoDeNotificacoes = createContext<(notificacao: Notificacao) => void>(() => {})

/** Mostra uma notificação no canto inferior esquerdo (ver Notificacoes.tsx). */
export const useNotificar = () => useContext(ContextoDeNotificacoes)
