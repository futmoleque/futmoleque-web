/** Ícones de linha (24x24, traço da cor do texto). Decorativos: quem usa põe o nome no botão ou link. */
const desenhos = {
  voltar: <path d="m15 5-7 7 7 7" />,
  avancar: <path d="m9 5 7 7-7 7" />,
  fechar: <path d="m5.5 5.5 13 13m0-13-13 13" />,
  visto: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  estrela: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z" />,
  gols: (
    <>
      <path d="M2 19h3V6h14v13h3" />
      <circle cx="12" cy="16.5" r="2.5" />
    </>
  ),
  assistencias: <path d="m4 5 5 2.5 3 5 6.5 1.5c1.6.4 2.5 1.5 2.5 3H8.5L3 11l1-6Zm6 12v2.5m4-2.5v2.5m4-2.5v2.5" />,
  defesas: <path d="M7.5 21v-3.5L4 12.8a1.4 1.4 0 0 1 2.3-1.6L8 13V5.8a1.3 1.3 0 0 1 2.6 0V10 4.3a1.3 1.3 0 0 1 2.6 0V10 5.3a1.3 1.3 0 0 1 2.6 0V11 7.8a1.3 1.3 0 0 1 2.6 0V16L17 18v3H7.5Z" />,
  desarmes: <path d="M12 3 4 6v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-3ZM9 9l6 6m0-6-6 6" />,
  positiva: <path d="M7 11v9H4v-9h3Zm0 0 4-8c1.7 0 2.5 1 2.3 2.6L12.8 9H18c1.5 0 2.3 1.2 2 2.5l-1.6 7c-.3 1-1 1.5-2 1.5H7" />,
  negativa: <path d="M17 13V4h3v9h-3Zm0 0-4 8c-1.7 0-2.5-1-2.3-2.6l.5-3.4H6c-1.5 0-2.3-1.2-2-2.5l1.6-7c.3-1 1-1.5 2-1.5H17" />,
  inicio: <path d="M3 11 12 4l9 7v9h-6v-6H9v6H3v-9Z" />,
  explorar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  jogos: (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  cartinha: <path d="M6 4h12v12l-6 4-6-4V4Zm6 4v5m-2.5-2.5h5" />,
  perfil: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4.5 4.5-6.5 8-6.5s7 2 8 6.5" />
    </>
  ),
  bola: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m12 7 4 3-1.5 4.5h-5L8 10l4-3Zm0 0V3m4 7 4.5-1.5M14.5 14.5 17 19m-7.5-4.5L7 19m1-9L3.5 8.5" />
    </>
  ),
  campo: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
      <path d="M12 5v14" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M2.5 9h3v6h-3M21.5 9h-3v6h3" />
    </>
  ),
  local: <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  relogio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pessoas: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.7-3.6 3.4-5.5 6.5-5.5s5.8 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.7 3.1 2.4 3.5 5.2" />
    </>
  ),
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  compartilhar: <path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />,
  confirmado: <path d="M12 3 4 6v5c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-3Zm-3.5 9 2.5 2.5 4.5-5" />,
  coroa: <path d="M4 18h16M4.5 15 3 7l5 4 4-6 4 6 5-4-1.5 8h-15Z" />,
  busca: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  novo: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v8m-4-4h8" />
    </>
  ),
  conversa: (
    <>
      <path d="m3.5 20.5 1.3-4.2a8.5 8.5 0 1 1 3.2 3L3.5 20.5Z" />
      <path d="M9 8.2c-.7 3.4 3 7 6.4 6.8l.6-1.7-2-1.1-1.1.8c-.9-.4-1.6-1.1-2-2l.8-1.1-1-2L9 8.2Z" />
    </>
  ),
  mais: (
    <>
      <circle cx="12" cy="5.5" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="18.5" r="1" />
    </>
  ),
  remover: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.7-3.6 3.4-5.5 6.5-5.5s5.8 1.9 6.5 5.5M16 11h6" />
    </>
  ),
  adicionar: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.7-3.6 3.4-5.5 6.5-5.5s5.8 1.9 6.5 5.5M19 8v6m-3-3h6" />
    </>
  ),
} as const

export type NomeDoIcone = keyof typeof desenhos

export default function Icone({ nome, className = 'icone' }: { nome: NomeDoIcone; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {desenhos[nome]}
    </svg>
  )
}
