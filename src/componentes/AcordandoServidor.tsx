import { useEffect, useState } from 'react'
import { urlDaApi } from '../api/cliente.ts'

/** Sem resposta da API depois disso, ela está acordando (no plano grátis dorme após 15 min sem uso). */
export const ESPERA_ATE_AVISAR = 3000

/** Ao abrir o site, chama /saude; se demorar, avisa que o servidor está acordando até ele responder. */
export default function AcordandoServidor() {
  const [acordando, setAcordando] = useState(false)

  useEffect(() => {
    const cancelar = new AbortController()
    const aviso = setTimeout(() => setAcordando(true), ESPERA_ATE_AVISAR)
    const respondeu = () => {
      clearTimeout(aviso)
      if (!cancelar.signal.aborted) setAcordando(false)
    }
    globalThis.fetch(`${urlDaApi}/saude`, { signal: cancelar.signal }).then(respondeu, respondeu)
    return () => {
      cancelar.abort()
      clearTimeout(aviso)
    }
  }, [])

  if (!acordando) return null
  return (
    <div className="notificacoes">
      <div className="notificacao notificacao--aviso" role="status">
        <span className="notificacao__icone" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8v4l2.5 2" />
          </svg>
        </span>
        <div className="notificacao__texto">
          <strong>Acordando o servidor</strong>
          <span>Na fase de testes ele dorme quando ninguém usa. Pode levar até 1 minuto.</span>
        </div>
      </div>
    </div>
  )
}
