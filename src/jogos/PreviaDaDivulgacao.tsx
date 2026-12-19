import { useEffect, useRef } from 'react'
import { ALTURA, LARGURA, type Divulgacao } from './divulgacao.ts'

/** A imagem de divulgação desenhada num canvas na página (o CSS reduz o tamanho). */
export default function PreviaDaDivulgacao({ divulgacao }: { divulgacao: Divulgacao }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const chave = JSON.stringify(divulgacao)

  useEffect(() => {
    // Sem canvas (ex.: nos testes), a prévia só fica vazia.
    const alvo = canvas.current
    if (!alvo) return
    import('./desenhoDaDivulgacao.ts')
      .then(({ desenharDivulgacao }) => desenharDivulgacao(alvo, JSON.parse(chave) as Divulgacao))
      .catch(() => {})
  }, [chave])

  return <canvas ref={canvas} width={LARGURA} height={ALTURA} role="img" aria-label={`Imagem de divulgação: ${divulgacao.nome}`} />
}
