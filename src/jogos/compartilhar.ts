export type ComoCompartilhou = 'compartilhado' | 'copiado' | 'naoCopiado'

/** A pessoa fechou o menu do aparelho: não é erro, não avisa nada. */
export const desistiuDeCompartilhar = (erro: unknown) => erro instanceof Error && erro.name === 'AbortError'

/**
 * Copia para a área de transferência: pela Clipboard API e, se ela faltar ou for recusada
 * (sem permissão, página sem foco), por um textarea escondido com execCommand('copy').
 * Devolve false só quando os dois falham.
 */
export async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return copiarPeloCampo(texto)
  }
}

function copiarPeloCampo(texto: string) {
  const foco = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const campo = Object.assign(document.createElement('textarea'), { value: texto, readOnly: true })
  campo.setAttribute('aria-hidden', 'true')
  Object.assign(campo.style, { position: 'fixed', top: '0', left: '0', opacity: '0' })
  document.body.append(campo)
  campo.select()
  try {
    return typeof document.execCommand === 'function' && document.execCommand('copy')
  } catch {
    return false
  } finally {
    campo.remove()
    foco?.focus()
  }
}

/**
 * Abre o menu do aparelho com os dados; sem ele, ou se ele falhar por qualquer motivo que não seja
 * a pessoa fechar (AbortError, que sobe para quem chama), copia o texto.
 */
async function compartilharOuCopiar(dados: ShareData, textoParaCopiar: string): Promise<ComoCompartilhou> {
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(dados)
      return 'compartilhado'
    } catch (erro) {
      if (desistiuDeCompartilhar(erro)) throw erro
    }
  }
  return (await copiar(textoParaCopiar)) ? 'copiado' : 'naoCopiado'
}

/** Link pelo menu do aparelho ou copiado. */
export const compartilharLink = (url: string, titulo: string) => compartilharOuCopiar({ title: titulo, url }, url)

/** Texto pelo menu do aparelho ou copiado. */
export const compartilharTexto = (titulo: string, texto: string) => compartilharOuCopiar({ title: titulo, text: texto }, texto)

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
 * Imagem com texto: pelo menu do aparelho, quando ele aceita arquivos; senão (ou se o menu falhar)
 * baixa o PNG e copia o texto ('baixadoSemTexto' quando a cópia não deu). O AbortError (a pessoa
 * fechou o menu) sobe para quem chama.
 */
export async function compartilharImagem(imagem: Blob, nome: string, titulo: string, texto: string): Promise<ComoCompartilhouImagem> {
  const arquivo = new File([imagem], nome, { type: imagem.type || 'image/png' })
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: titulo, text: texto })
      return 'compartilhado'
    } catch (erro) {
      if (desistiuDeCompartilhar(erro)) throw erro
    }
  }
  baixar(imagem, nome)
  return (await copiar(texto)) ? 'baixado' : 'baixadoSemTexto'
}
