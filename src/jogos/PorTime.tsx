import { Fragment, type ReactNode } from 'react'
import { agruparPorTime } from './times.ts'

type Props<T> = { itens: T[]; className: string; children: (item: T) => ReactNode }

/** Lista de jogadores (cada filho é um li): com times salvos, uma por time, com o nome dele e quantos são. */
export default function PorTime<T extends { time: number | string | null }>({ itens, className, children }: Props<T>) {
  const grupos = agruparPorTime(itens)
  if (!grupos) return <ul className={className}>{itens.map(children)}</ul>
  return grupos.map((grupo) => (
    <Fragment key={grupo.titulo}>
      <h3 className="titulo-do-time">
        {grupo.titulo} <small>{grupo.itens.length}</small>
      </h3>
      <ul className={className} aria-label={grupo.titulo}>
        {grupo.itens.map(children)}
      </ul>
    </Fragment>
  ))
}
