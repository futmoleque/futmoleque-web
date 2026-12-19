import { useState, type InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>

/** Campo de senha com botão de olho que mostra ou esconde o que foi digitado. */
export default function EntradaDeSenha(props: Props) {
  const [visivel, setVisivel] = useState(false)
  return (
    <div className="campo-senha">
      <input {...props} type={visivel ? 'text' : 'password'} />
      <button type="button" className="campo-senha__botao" aria-label={visivel ? 'Esconder senha' : 'Mostrar senha'} title={visivel ? 'Esconder senha' : 'Mostrar senha'} onClick={() => setVisivel(!visivel)}>
        {visivel ? <OlhoRiscado /> : <Olho />}
      </button>
    </div>
  )
}

function Olho() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function OlhoRiscado() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.2 3.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.6-.6 5-1.5" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
    </svg>
  )
}
