import type { FormEvent, ReactNode } from 'react'
import { CabecaDoCartao } from './Cartao.tsx'

type Props = {
  eyebrow: string
  titulo: string
  botao: string
  enviando: boolean
  erro?: Error | null
  aoEnviar: (dados: Record<string, string>) => void
  rodape?: ReactNode
  children: ReactNode
}

/** Formulário em cartão: lê os campos pelo name, mostra o erro da API e trava o botão enquanto envia. */
export default function Formulario({ eyebrow, titulo, botao, enviando, erro, aoEnviar, rodape, children }: Props) {
  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    aoEnviar(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
  }

  return (
    <form className="cartao" onSubmit={enviar}>
      <CabecaDoCartao eyebrow={eyebrow} titulo={titulo} />
      {children}
      {erro && <Aviso tipo="erro">{erro.message}</Aviso>}
      <button type="submit" className="botao botao--largo" disabled={enviando}>
        {enviando ? 'Enviando...' : botao}
      </button>
      {rodape && <div className="cartao__rodape">{rodape}</div>}
    </form>
  )
}

type CampoProps = { rotulo: string; name: string; type?: string; autoComplete?: string; defaultValue?: string; dica?: string }

export function Campo({ rotulo, name, type = 'text', autoComplete, defaultValue, dica }: CampoProps) {
  const ehSenha = type === 'password'
  const idDaDica = dica ? `${name}-dica` : undefined
  return (
    <label className="campo">
      <span className="campo__rotulo">{rotulo}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        minLength={ehSenha ? 8 : undefined}
        aria-describedby={idDaDica}
        required
      />
      {dica && (
        <span id={idDaDica} className="campo__dica">
          {dica}
        </span>
      )}
    </label>
  )
}

export function Aviso({ tipo, children }: { tipo: 'erro' | 'sucesso' | 'nota'; children: ReactNode }) {
  return (
    <p className={`aviso aviso--${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

/** Rótulo pequeno em cima de um valor, para dados que não se editam. */
export function Dado({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="dado">
      <span className="dado__rotulo">{rotulo}</span>
      <span className="dado__valor">{children}</span>
    </div>
  )
}
