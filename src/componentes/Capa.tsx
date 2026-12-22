import type { ReactNode } from 'react'
import Escudo from './Escudo.tsx'

/** Capa das peladas, sem foto: as listras do time, as linhas do campo e o escudo. */
export default function Capa({ className = '', children }: { className?: string; children?: ReactNode }) {
  return (
    <div className={`capa ${className}`}>
      <svg className="capa__campo" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d="M200 0v200M0 45h52v110H0M400 45h-52v110h52M52 78a30 30 0 0 1 0 44M348 78a30 30 0 0 0 0 44" />
        <circle cx="200" cy="100" r="42" />
      </svg>
      <Escudo className="capa__escudo" />
      {children}
    </div>
  )
}
