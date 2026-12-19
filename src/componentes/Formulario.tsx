import type { FormEvent, ReactNode } from 'react'
import CampoDoForm from './CampoDoForm.tsx'
import { CabecaDoCartao } from './Cartao.tsx'
import EntradaDeSenha from './EntradaDeSenha.tsx'

type Props = {
  eyebrow: string
  titulo: string
  botao: string
  enviando: boolean
  erro?: Error | null
  aoEnviar: (dados: Record<string, string>) => void
  rodape?: ReactNode
  /** Menos respiro, para caber sem rolagem quando o formulário tem mais campos. */
  compacto?: boolean
  children: ReactNode
}

/** Formulário em cartão: lê os campos pelo name, mostra o erro da API e trava o botão enquanto envia. */
export default function Formulario({ eyebrow, titulo, botao, enviando, erro, aoEnviar, rodape, compacto, children }: Props) {
  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    aoEnviar(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
  }

  return (
    <form className={compacto ? 'cartao cartao--compacto' : 'cartao'} onSubmit={enviar}>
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

type CampoProps = { rotulo: string; name: string; type?: string; autoComplete?: string; defaultValue?: string; dica?: string; erro?: string }

/** Campo obrigatório; o de senha vem com o botão de mostrar e no mínimo 8 caracteres. */
export function Campo({ rotulo, name, type = 'text', autoComplete, defaultValue, dica, erro }: CampoProps) {
  return (
    <CampoDoForm rotulo={rotulo} nome={name} dica={dica} erro={erro}>
      {(atributos) => {
        const comuns = { ...atributos, autoComplete, defaultValue, required: true }
        return type === 'password' ? <EntradaDeSenha {...comuns} minLength={8} /> : <input {...comuns} type={type} />
      }}
    </CampoDoForm>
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
