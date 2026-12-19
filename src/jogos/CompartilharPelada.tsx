import { useRef, useState } from 'react'
import Icone from '../componentes/Icone.tsx'
import { useNotificar, type Notificacao } from '../componentes/notificacoes.ts'
import { compartilharImagem, compartilharTexto, desistiuDeCompartilhar, type ComoCompartilhouImagem } from './compartilhar.ts'
import { nomeDoArquivo, textoDaDivulgacao, type Divulgacao } from './divulgacao.ts'

type Props = {
  divulgacao: Divulgacao
  /** Link da página do jogo, que vai no texto junto com a imagem. */
  link: string
  /** Texto da lista de jogadores; sem ele, não mostra "Compartilhar lista de jogadores". */
  lista?: string
}

const ERRO: Notificacao = { tipo: 'erro', titulo: 'Não deu para compartilhar', mensagem: 'Tente de novo em instantes.' }
const LISTA_COPIADA: Notificacao = { tipo: 'sucesso', titulo: 'Lista copiada', mensagem: 'Cole no grupo da pelada.' }
const LISTA_NAO_COPIADA: Notificacao = { tipo: 'erro', titulo: 'Não deu para copiar a lista', mensagem: 'Tente de novo em instantes.' }

/** Aviso quando não deu para abrir o menu do aparelho (no celular o próprio menu já é a resposta). */
function avisoDaImagem(como: Exclude<ComoCompartilhouImagem, 'compartilhado'>, link: string): Notificacao {
  const mensagem = como === 'baixado' ? 'O texto com o link do jogo foi copiado: cole junto com a imagem.' : `Mande junto o link do jogo: ${link}`
  return { tipo: 'sucesso', titulo: 'Imagem baixada', mensagem }
}

/**
 * "Compartilhar": a imagem de divulgação (PNG 1080x1920) com o texto e o link do jogo, pelo menu do aparelho
 * ou, sem ele, baixada com o texto copiado. "Compartilhar lista de jogadores": o texto da lista, do mesmo jeito.
 */
export default function CompartilharPelada({ divulgacao, link, lista }: Props) {
  const notificar = useNotificar()
  const preparar = usePngDaDivulgacao(divulgacao)
  const [gerando, setGerando] = useState(false)

  async function compartilharDivulgacao() {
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

  async function compartilharLista(texto: string) {
    try {
      const como = await compartilharTexto(divulgacao.nome, texto)
      if (como === 'copiado') notificar(LISTA_COPIADA)
      if (como === 'naoCopiado') notificar(LISTA_NAO_COPIADA)
    } catch (erro) {
      if (!desistiuDeCompartilhar(erro)) notificar(ERRO)
    }
  }

  return (
    <div className="compartilhar-pelada">
      <button
        type="button"
        className="botao botao--contorno botao--pequeno compartilhar-pelada__botao"
        disabled={gerando}
        onPointerEnter={() => void preparar()}
        onFocus={() => void preparar()}
        onClick={compartilharDivulgacao}
      >
        <Icone nome="compartilhar" />
        {gerando ? 'Gerando imagem...' : 'Compartilhar'}
      </button>
      {lista !== undefined && (
        <button type="button" className="botao botao--contorno botao--pequeno compartilhar-pelada__botao" onClick={() => compartilharLista(lista)}>
          <Icone nome="pessoas" />
          Compartilhar lista de jogadores
        </button>
      )}
    </div>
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
