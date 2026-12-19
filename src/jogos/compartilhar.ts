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

/** O navegador recusou abrir o compartilhar (ex.: passou tempo demais desde o clique): vale o plano B. */
const recusado = (erro: unknown) => erro instanceof Error && erro.name === 'NotAllowedError'

/** Copia para a área de transferência; sem permissão, devolve false em vez de falhar. */
export async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}

/** Baixa o arquivo por um link com download (para quem não tem o compartilhar com arquivos). */
export function baixar(arquivo: Blob, nome: string) {
  const url = URL.createObjectURL(arquivo)
  const link = Object.assign(document.createElement('a'), { href: url, download: nome })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type ComoCompartilhouImagem = 'compartilhado' | 'baixado' | 'baixadoSemTexto'

/**
 * Imagem com texto: pelo menu do aparelho, quando ele aceita arquivos; senão baixa o PNG e copia o texto
 * ('baixadoSemTexto' quando a cópia não deu). O AbortError (a pessoa fechou o menu) sobe para quem chama.
 */
export async function compartilharImagem(imagem: Blob, nome: string, titulo: string, texto: string): Promise<ComoCompartilhouImagem> {
  const arquivo = new File([imagem], nome, { type: imagem.type || 'image/png' })
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: titulo, text: texto })
      return 'compartilhado'
    } catch (erro) {
      if (!recusado(erro)) throw erro
    }
  }
  baixar(imagem, nome)
  return (await copiar(texto)) ? 'baixado' : 'baixadoSemTexto'
}

/** Texto pelo menu do aparelho ou, sem ele, copiado. Falha só se nem copiar der. */
export async function compartilharTexto(titulo: string, texto: string): Promise<'compartilhado' | 'copiado'> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: titulo, text: texto })
      return 'compartilhado'
    } catch (erro) {
      if (!recusado(erro)) throw erro
    }
  }
  await navigator.clipboard.writeText(texto)
  return 'copiado'
}
