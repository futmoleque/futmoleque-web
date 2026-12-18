import type { FormEvent, ReactNode } from 'react'

type Props = {
  titulo: string
  botao: string
  enviando: boolean
  erro?: Error | null
  aoEnviar: (dados: Record<string, string>) => void
  children: ReactNode
}

/** Formulário simples: lê os campos pelo name, mostra o erro da API e trava o botão enquanto envia. */
export default function Formulario({ titulo, botao, enviando, erro, aoEnviar, children }: Props) {
  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    aoEnviar(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
  }

  return (
    <form className="cartao" onSubmit={enviar}>
      <h1>{titulo}</h1>
      {children}
      {erro && <Aviso tipo="erro">{erro.message}</Aviso>}
      <button type="submit" className="botao" disabled={enviando}>
        {enviando ? 'Enviando...' : botao}
      </button>
    </form>
  )
}

type CampoProps = { rotulo: string; name: string; type?: string; autoComplete?: string; defaultValue?: string }

export function Campo({ rotulo, name, type = 'text', autoComplete, defaultValue }: CampoProps) {
  const ehSenha = type === 'password'
  return (
    <label className="campo">
      <span>{rotulo}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        minLength={ehSenha ? 8 : undefined}
        required
      />
    </label>
  )
}

export function Aviso({ tipo, children }: { tipo: 'erro' | 'sucesso'; children: ReactNode }) {
  return (
    <p className={`aviso aviso--${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}
