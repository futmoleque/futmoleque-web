import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_internal.wasm?url'
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_internal.js?url'
import type { ImageSegmenter } from '@mediapipe/tasks-vision'

/**
 * Recorte da pessoa na foto da cartinha, todo no navegador (a foto não sai do PC antes do envio).
 * Usa o segmentador de pessoas do MediaPipe (Google, Apache-2.0): o WASM vem do próprio front e o modelo,
 * do repositório oficial do MediaPipe. Tudo só é carregado quando alguém escolhe uma foto.
 */
const MODELO = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite'

/** A partir de quanto de certeza um pixel é da pessoa (entre os dois, a borda fica suave). */
const CERTEZA_MINIMA = 0.35
const CERTEZA_TOTAL = 0.75
/** Folga em volta da pessoa no recorte final, em fração do tamanho dela. */
const FOLGA = 0.04

let segmentador: Promise<ImageSegmenter> | undefined

function carregarSegmentador() {
  segmentador ??= import('@mediapipe/tasks-vision').then(({ ImageSegmenter }) =>
    ImageSegmenter.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      { baseOptions: { modelAssetPath: MODELO }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false },
    ),
  )
  return segmentador
}

/**
 * Tira o fundo da foto: a pessoa fica com fundo transparente e o quadro é cortado em volta dela.
 * Devolve null se não achar ninguém (aí vai a foto inteira).
 */
export async function recortarPessoa(tela: HTMLCanvasElement): Promise<HTMLCanvasElement | null> {
  const resultado = (await carregarSegmentador()).segment(tela)
  // Classe 0 do modelo multiclasse é o fundo; o resto (cabelo, rosto, corpo, roupa) é a pessoa.
  const fundo = resultado.confidenceMasks?.[0]
  if (!fundo) return null
  const certezas = fundo.getAsFloat32Array()
  const { width: largura, height: altura } = fundo
  resultado.close()

  const contexto = tela.getContext('2d')!
  const pixels = contexto.getImageData(0, 0, largura, altura)
  const caixa = { x0: largura, y0: altura, x1: -1, y1: -1 }
  for (let i = 0; i < certezas.length; i++) {
    const alfa = suavizar(1 - certezas[i])
    pixels.data[i * 4 + 3] = Math.round(alfa * 255)
    if (alfa > 0.5) {
      const x = i % largura
      const y = (i - x) / largura
      caixa.x0 = Math.min(caixa.x0, x)
      caixa.x1 = Math.max(caixa.x1, x)
      caixa.y0 = Math.min(caixa.y0, y)
      caixa.y1 = Math.max(caixa.y1, y)
    }
  }
  if (caixa.x1 < 0 || (caixa.x1 - caixa.x0) * (caixa.y1 - caixa.y0) < largura * altura * 0.02) return null
  contexto.putImageData(pixels, 0, 0)
  return cortar(tela, caixa)
}

const suavizar = (certeza: number) => Math.min(1, Math.max(0, (certeza - CERTEZA_MINIMA) / (CERTEZA_TOTAL - CERTEZA_MINIMA)))

function cortar(tela: HTMLCanvasElement, { x0, y0, x1, y1 }: { x0: number; y0: number; x1: number; y1: number }) {
  const folga = Math.round(Math.max(x1 - x0, y1 - y0) * FOLGA)
  const x = Math.max(0, x0 - folga)
  const y = Math.max(0, y0 - folga)
  const recorte = document.createElement('canvas')
  recorte.width = Math.min(tela.width, x1 + folga) - x
  recorte.height = Math.min(tela.height, y1 + folga) - y
  recorte.getContext('2d')!.drawImage(tela, x, y, recorte.width, recorte.height, 0, 0, recorte.width, recorte.height)
  return recorte
}
