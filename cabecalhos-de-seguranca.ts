import type { Plugin } from 'vite'

/** Modelo do recorte da foto (src/cartinha/recorte.ts), baixado do repositório oficial do MediaPipe. */
const MODELO_DO_RECORTE = 'https://storage.googleapis.com'

/**
 * Content-Security-Policy do front: só roda código do próprio site e só conversa com a API
 * e com o modelo do recorte. É a principal defesa contra XSS (o JWT fica no localStorage).
 * 'wasm-unsafe-eval' é para o WASM do MediaPipe; blob: e data: são das fotos montadas no navegador.
 */
export function politicaDeConteudo(urlDaApi: string) {
  return [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval'",
    "style-src 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self' ${new URL(urlDaApi).origin} ${MODELO_DO_RECORTE}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}

export function cabecalhosDeSeguranca(urlDaApi: string): Record<string, string> {
  return {
    'Content-Security-Policy': politicaDeConteudo(urlDaApi),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
    'Strict-Transport-Security': 'max-age=31536000',
  }
}

/** Arquivo _headers do Cloudflare Pages: segurança em tudo e cache longo nos arquivos com hash. */
export function arquivoHeaders(urlDaApi: string) {
  const seguranca = Object.entries(cabecalhosDeSeguranca(urlDaApi)).map(([nome, valor]) => `  ${nome}: ${valor}`)
  return ['/*', ...seguranca, '', '/assets/*', '  Cache-Control: public, max-age=31536000, immutable', ''].join('\n')
}

/**
 * Gera dist/_headers no build e aplica os mesmos cabeçalhos no `vite preview`, para conferir a CSP no PC.
 * O `vite` de desenvolvimento fica sem CSP (o recarregamento a quente precisa de script inline).
 */
export function pluginDeSeguranca(urlDaApi: string): Plugin {
  return {
    name: 'futmoleque-cabecalhos-de-seguranca',
    config: () => ({ preview: { headers: cabecalhosDeSeguranca(urlDaApi) } }),
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '_headers', source: arquivoHeaders(urlDaApi) })
    },
  }
}
