import { useRef, useState, type ReactNode } from 'react'
import { useNotificar, type Notificacao } from '../componentes/notificacoes.ts'
import { compartilharImagem, compartilharTexto, desistiuDeCompartilhar, type ComoCompartilhouImagem } from './compartilhar.ts'
import { nomeDoArquivo, textoDaDivulgacao, type Divulgacao } from './divulgacao.ts'

const ERRO: Notificacao = { tipo: 'erro', titulo: 'Não deu para compartilhar', mensagem: 'Tente de novo em instantes.' }
const LISTA_COPIADA: Notificacao = { tipo: 'sucesso', titulo: 'Lista copiada', mensagem: 'Cole no grupo da pelada.' }
const LISTA_NAO_COPIADA: Notificacao = { tipo: 'erro', titulo: 'Não deu para copiar a lista', mensagem: 'Tente de novo em instantes.' }

/** Aviso quando não deu para abrir o menu do aparelho (no celular o próprio menu já é a resposta). */
function avisoDaImagem(como: Exclude<ComoCompartilhouImagem, 'compartilhado'>, link: string): Notificacao {
  const mensagem = como === 'baixado' ? 'O texto com o link do jogo foi copiado: cole junto com a imagem.' : `Mande junto o link do jogo: ${link}`
  return { tipo: 'sucesso', titulo: 'Imagem baixada', mensagem }
}

type PropsDaImagem = {
  divulgacao: Divulgacao
  /** Link da página do jogo, que vai no texto junto com a imagem. */
  link: string
  className: string
  /** Nome acessível, quando o botão é só um ícone. */
  rotulo?: string
  children: ReactNode
}

/**
 * "Compartilhar": a imagem de divulgação (PNG 1080x1920) com o texto e o link do jogo, pelo menu do aparelho
 * ou, sem ele, baixada com o texto copiado.
 */
export function BotaoCompartilhar({ divulgacao, link, className, rotulo = 'Compartilhar', children }: PropsDaImagem) {
  const notificar = useNotificar()
  const preparar = usePngDaDivulgacao(divulgacao)
  const [gerando, setGerando] = useState(false)

  async function compartilhar() {
    setGerando(true)
    try {
      const como = await compartilharImagem(await preparar(), nomeDoArquivo(divulgacao), divulgacao.nome, textoDaDivulgacao(divulgacao, link))
      if (como !== 'compartilhado') notificar(avisoDaImagem(como, link))
    } catch (erro) {
      if (!desistiuDeCompartilhar(erro)) notificar(ERRO)
    } finally {
      setGerando(false)
    }
  }

  return (
    <button
      type="button"
      className={className}
      aria-label={rotulo}
      aria-busy={gerando}
      disabled={gerando}
      onPointerEnter={() => void preparar()}
      onFocus={() => void preparar()}
      onClick={compartilhar}
    >
      {children}
    </button>
  )
}

/** Compartilha um texto (a lista de jogadores ou os times), pelo menu do aparelho ou copiado. */
export function BotaoCompartilharLista({ titulo, lista, children }: { titulo: string; lista: string; children: ReactNode }) {
  const notificar = useNotificar()

  async function compartilhar() {
    try {
      const como = await compartilharTexto(titulo, lista)
      if (como === 'copiado') notificar(LISTA_COPIADA)
      if (como === 'naoCopiado') notificar(LISTA_NAO_COPIADA)
    } catch (erro) {
      if (!desistiuDeCompartilhar(erro)) notificar(ERRO)
    }
  }

  return (
    <button type="button" className="botao botao--grande botao--contorno-dourado" onClick={compartilhar}>
      {children}
    </button>
  )
}

/**
 * O PNG começa a ser gerado ao passar o mouse ou focar o botão e fica guardado enquanto os dados não mudam:
 * assim o menu do aparelho abre logo depois do clique (o navegador recusa se demorar).
 */
function usePngDaDivulgacao(divulgacao: Divulgacao) {
  const guardado = useRef<{ chave: string; png: Promise<Blob> } | null>(null)
  return () => {
    const chave = JSON.stringify(divulgacao)
    if (guardado.current?.chave !== chave) {
      const png = import('./desenhoDaDivulgacao.ts').then(({ gerarImagemDeDivulgacao }) => gerarImagemDeDivulgacao(divulgacao))
      // Se falhar, tenta de novo no próximo clique (o erro aparece para quem esperou por ele).
      png.catch(() => {
        if (guardado.current?.png === png) guardado.current = null
      })
      guardado.current = { chave, png }
    }
    return guardado.current.png
  }
}
