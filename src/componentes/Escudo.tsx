import escudo from './escudo.png'

/** Escudo oficial do FutMoleque. Decorativo por padrão; passe `rotulo` quando ele for o único nome visível. */
export default function Escudo({ className, rotulo }: { className: string; rotulo?: string }) {
  return <img className={className} src={escudo} alt={rotulo ?? ''} width="259" height="360" />
}
