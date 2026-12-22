import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import Icone from './Icone.tsx'

type Props = { titulo: string; aoFechar: () => void; children: ReactNode }

/** Folha que sobe de baixo no celular e vira janela no centro no PC. Fecha no X, no Esc e ao tocar fora. */
export default function Folha({ titulo, aoFechar, children }: Props) {
  const folha = useRef<HTMLDialogElement>(null)
  const idDoTitulo = useId()

  useEffect(() => {
    const dialogo = folha.current
    dialogo?.showModal()
    return () => dialogo?.close()
  }, [])

  // O dialog ocupa só a folha: um clique com ele como alvo caiu no fundo escuro.
  const aoClicar = (evento: MouseEvent) => {
    if (evento.target === folha.current) aoFechar()
  }

  return (
    <dialog
      ref={folha}
      className="folha"
      aria-labelledby={idDoTitulo}
      onClick={aoClicar}
      onCancel={(evento) => {
        evento.preventDefault()
        aoFechar()
      }}
    >
      <div className="folha__caixa">
        <header className="folha__topo">
          <button type="button" className="botao-de-icone" aria-label={`Fechar: ${titulo}`} onClick={aoFechar}>
            <Icone nome="fechar" />
          </button>
          <h2 id={idDoTitulo}>{titulo}</h2>
        </header>
        <div className="folha__conteudo">{children}</div>
      </div>
    </dialog>
  )
}

type PropsDaConfirmacao = {
  titulo: string
  botao: string
  perigo?: boolean
  /** Roda ao confirmar; se falhar, a folha fica aberta com a mensagem. */
  executar: () => Promise<unknown>
  mensagemDoErro: (erro: Error) => string
  aoConcluir: () => void
  aoFechar: () => void
  children: ReactNode
}

/** Folha que explica uma ação sem volta e só a executa no botão. */
export function FolhaDeConfirmacao({ titulo, botao, perigo = false, executar, mensagemDoErro, aoConcluir, aoFechar, children }: PropsDaConfirmacao) {
  const [estado, setEstado] = useState<{ ocupada: boolean; erro: string | null }>({ ocupada: false, erro: null })

  // Pela promessa, e não pelo onSuccess do mutate: a ação costuma tirar da tela quem abriu a folha.
  const confirmar = () => {
    setEstado({ ocupada: true, erro: null })
    executar().then(aoConcluir, (erro: Error) => setEstado({ ocupada: false, erro: mensagemDoErro(erro) }))
  }

  return (
    <Folha titulo={titulo} aoFechar={aoFechar}>
      {children}
      {estado.erro && (
        <p className="aviso aviso--erro" role="alert">
          {estado.erro}
        </p>
      )}
      <button type="button" className={perigo ? 'botao botao--grande botao--vermelho' : 'botao botao--grande botao--dourado'} disabled={estado.ocupada} onClick={confirmar}>
        {estado.ocupada ? 'Um instante...' : botao}
      </button>
    </Folha>
  )
}
