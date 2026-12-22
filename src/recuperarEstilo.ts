const CHAVE = 'futmoleque.recargas-sem-estilo'
const LIMITE = 3
const ESPERA_EM_MS = 3000

/**
 * Durante uma publicação, a página nova pode chegar segundos antes do CSS dela. Se o CSS não carregou, recarrega a página
 * depois de uma espera, até 3 vezes. Com o CSS no lugar, zera a conta para a próxima publicação.
 */
export function recuperarEstilo(recarregar: () => void = () => location.reload()) {
  const folhas = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')]
  if (folhas.every((folha) => folha.sheet)) {
    sessionStorage.removeItem(CHAVE)
    return
  }

  const recargas = Number(sessionStorage.getItem(CHAVE))
  if (recargas >= LIMITE) return
  sessionStorage.setItem(CHAVE, String(recargas + 1))
  setTimeout(recarregar, ESPERA_EM_MS)
}
