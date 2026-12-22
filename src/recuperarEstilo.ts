const CHAVE = 'futmoleque.recargas-sem-estilo'
const LIMITE = 3
const ESPERA_EM_MS = 3000

/** Quando o arquivo dá erro, o navegador cria a folha mesmo assim, mas não deixa ler as regras. */
function carregou(folha: HTMLLinkElement) {
  try {
    return Boolean(folha.sheet?.cssRules.length)
  } catch {
    return false
  }
}

/**
 * Durante uma publicação, a página nova pode chegar segundos antes do CSS dela. Se o CSS não carregou, recarrega a página
 * depois de uma espera, até 3 vezes. Com o CSS no lugar, zera a conta para a próxima publicação.
 */
export function recuperarEstilo(recarregar: () => void = () => location.reload()) {
  const folhas = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href^="/assets/"]')]
  if (folhas.every(carregou)) {
    sessionStorage.removeItem(CHAVE)
    return
  }

  const recargas = Number(sessionStorage.getItem(CHAVE))
  if (recargas >= LIMITE) return
  sessionStorage.setItem(CHAVE, String(recargas + 1))
  setTimeout(recarregar, ESPERA_EM_MS)
}
