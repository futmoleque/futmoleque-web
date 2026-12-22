import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ContextoDeNotificacoes, type Notificacao } from './notificacoes.ts'

/** Tempo na tela: o erro fica mais, para dar tempo de ler. Dá para fechar antes no X. */
const DURACAO = { sucesso: 5000, erro: 8000 }

/** Notificações no canto inferior esquerdo: verde para sucesso, vermelha para erro, com ícone, título e X. A nova toma o lugar da de sucesso, para não empilhar sobre a tela. */
export default function Notificacoes({ children }: { children: ReactNode }) {
  const [lista, setLista] = useState<(Notificacao & { id: number })[]>([])
  const ultimoId = useRef(0)

  const fechar = useCallback((id: number) => setLista((atual) => atual.filter((item) => item.id !== id)), [])

  const notificar = useCallback(
    (notificacao: Notificacao) => {
      const id = ++ultimoId.current
      setLista((atual) => [...atual.filter(({ tipo }) => tipo === 'erro'), { ...notificacao, id }])
      setTimeout(() => fechar(id), DURACAO[notificacao.tipo])
    },
    [fechar],
  )

  return (
    <ContextoDeNotificacoes value={notificar}>
      {children}
      <div className="notificacoes">
        {lista.map((item) => (
          <div key={item.id} className={`notificacao notificacao--${item.tipo}`} role={item.tipo === 'erro' ? 'alert' : 'status'}>
            <span className="notificacao__icone" aria-hidden="true">
              <svg viewBox="0 0 24 24">{item.tipo === 'erro' ? <path d="M8 8l8 8M16 8l-8 8" /> : <path d="M7 12.5l3.2 3.2L17 9" />}</svg>
            </span>
            <div className="notificacao__texto">
              <strong>{item.titulo}</strong>
              <span>{item.mensagem}</span>
            </div>
            <button type="button" className="notificacao__fechar" aria-label="Fechar notificação" onClick={() => fechar(item.id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 7l10 10M17 7L7 17" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ContextoDeNotificacoes>
  )
}
