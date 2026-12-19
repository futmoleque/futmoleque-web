// Convite aberto por quem ainda não pode vê-lo (sem sessão ou com o cadastro pela metade): o código fica guardado
// e o início logado, com o cadastro completo, leva de volta a ele (ver RotaProtegida e Inicio).
const CHAVE = 'futmoleque.convite'
const ROTA_DO_CONVITE = /^\/convite\/([^/]+)$/

/** Guarda o código se o caminho for de um convite (/convite/{codigo}). */
export function guardarConvitePendente(caminho: string) {
  const codigo = ROTA_DO_CONVITE.exec(caminho)?.[1]
  if (codigo) localStorage.setItem(CHAVE, codigo)
}

export const convitePendente = () => localStorage.getItem(CHAVE)

export const esquecerConvitePendente = () => localStorage.removeItem(CHAVE)
