import type { ReactNode } from 'react'

type AtributosDoCampo = { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

type CampoDoFormProps = { rotulo: string; nome: string; erro?: string; dica?: string; children: (atributos: AtributosDoCampo) => ReactNode }

/** Rótulo, controle, dica e erro do campo, ligados por id para os leitores de tela. */
export default function CampoDoForm({ rotulo, nome, erro, dica, children }: CampoDoFormProps) {
  const idDaDica = dica ? `${nome}-dica` : undefined
  const idDoErro = erro ? `${nome}-erro` : undefined
  const descricao = [idDoErro, idDaDica].filter(Boolean).join(' ') || undefined
  return (
    <div className={erro ? 'campo campo--erro' : 'campo'}>
      <label className="campo__rotulo" htmlFor={nome}>
        {rotulo}
      </label>
      {children({ id: nome, name: nome, 'aria-invalid': Boolean(erro), 'aria-describedby': descricao })}
      {erro && <ErroDoCampo id={idDoErro!}>{erro}</ErroDoCampo>}
      {dica && !erro && (
        <span id={idDaDica} className="campo__dica">
          {dica}
        </span>
      )}
    </div>
  )
}

export function ErroDoCampo({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={id} className="campo__erro">
      {children}
    </span>
  )
}
