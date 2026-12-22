/**
 * Abre o compartilhar do sistema (celular) ou, sem ele, copia o link para a área de transferência.
 * Devolve como foi; quem chama ignora o AbortError (a pessoa fechou o compartilhar).
 */
export async function compartilharLink(url: string, titulo: string): Promise<'compartilhado' | 'copiado'> {
  if (typeof navigator.share === 'function') {
    await navigator.share({ title: titulo, url })
    return 'compartilhado'
  }
  await navigator.clipboard.writeText(url)
  return 'copiado'
}

export const desistiuDeCompartilhar = (erro: unknown) => erro instanceof Error && erro.name === 'AbortError'
