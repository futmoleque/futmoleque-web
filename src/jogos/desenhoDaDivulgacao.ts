import escudoDoProjeto from '../componentes/escudo.png'
import { ALTURA, cortarComReticencias, LARGURA, quebrarTitulo, type Divulgacao, type Pilula } from './divulgacao.ts'

/**
 * Desenha a imagem de divulgação da pelada num canvas 1080x1920 (formato story), sem biblioteca:
 * fundo azul-marinho com listras diagonais que somem e o campo apagado, escudo com brilho, "FutMoleque",
 * cartão com borda dourada (selo, nome, quando, local e pílulas) e o rodapé.
 * Carregado só quando alguém compartilha (import dinâmico), junto com o escudo.
 */

const CENTRO = LARGURA / 2
const CORES = {
  fundo: '#060e22',
  marinho: '#0d1d42',
  azul: '#1c64e7',
  azulEscuro: '#1d4ed8',
  dourado: '#d8b25c',
  douradoClaro: '#f0d58e',
  branco: '#ffffff',
  texto: '#dbe3f0',
  suave: '#9fb0cc',
  preto: '#05080d',
}
const TITULO = "'Montserrat Variable', Montserrat, sans-serif"
const TEXTO = "'Inter Variable', Inter, sans-serif"
const fonte = (peso: number, tamanho: number, familia: string) => `${peso} ${tamanho}px ${familia}`

/** Ícones do Icone.tsx (24x24), traçados no canvas. */
const ICONES = {
  relogio: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 7v5l3 2',
  local: 'M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
}

/** Cartão: largura, respiro de dentro e área da página onde ele fica centralizado. */
const CARTAO = { x: 90, largura: 900, respiro: 64, topo: 660, base: 1785 }
const INTERIOR = CARTAO.largura - 2 * CARTAO.respiro

type Ctx = CanvasRenderingContext2D

/** Fontes e escudo prontos antes de desenhar (sem isso o canvas usa a fonte do sistema). */
export async function carregarRecursos(escudo = escudoDoProjeto) {
  const amostra = 'FutMoleque ÁÉÍÓÚÂÊÔÃÕÇ 0123456789 ×·…'
  const fontes = [fonte(900, 100, TITULO), fonte(800, 46, TITULO), fonte(800, 30, TEXTO), fonte(700, 46, TEXTO), fonte(500, 40, TEXTO), fonte(600, 30, TEXTO)]
  const [imagem] = await Promise.all([carregarImagem(escudo), ...fontes.map((item) => document.fonts.load(item, amostra))])
  return imagem
}

function carregarImagem(src: string) {
  const imagem = new Image()
  imagem.src = src
  return imagem.decode().then(() => imagem)
}

/** Desenha a divulgação no canvas (que vira 1080x1920). */
export async function desenharDivulgacao(canvas: HTMLCanvasElement, divulgacao: Divulgacao) {
  const escudo = await carregarRecursos()
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas indisponível.')
  canvas.width = LARGURA
  canvas.height = ALTURA
  desenharFundo(ctx)
  desenharCampo(ctx)
  desenharMarca(ctx, escudo)
  desenharCartao(ctx, divulgacao)
  desenharRodape(ctx)
}

/** O PNG da divulgação. */
export async function gerarImagemDeDivulgacao(divulgacao: Divulgacao) {
  const canvas = document.createElement('canvas')
  await desenharDivulgacao(canvas, divulgacao)
  return new Promise<Blob>((pronto, falhou) => canvas.toBlob((png) => (png ? pronto(png) : falhou(new Error('Não deu para gerar a imagem.'))), 'image/png'))
}

/** Azul-marinho com listras diagonais azuis que somem para o fundo-escuro de cima para baixo. */
function desenharFundo(ctx: Ctx) {
  const base = ctx.createLinearGradient(0, 0, 0, ALTURA)
  base.addColorStop(0, CORES.marinho)
  base.addColorStop(1, CORES.fundo)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, LARGURA, ALTURA)

  ctx.save()
  ctx.translate(CENTRO, ALTURA / 2)
  ctx.rotate(-Math.PI / 7)
  const passo = 150
  for (let x = -ALTURA, i = 0; x < ALTURA; x += passo, i++) {
    ctx.fillStyle = i % 2 ? CORES.azul : CORES.azulEscuro
    ctx.globalAlpha = i % 2 ? 0.34 : 0.2
    ctx.fillRect(x, -ALTURA, passo * 0.5, ALTURA * 2)
  }
  ctx.restore()

  const some = ctx.createLinearGradient(0, 0, 0, ALTURA)
  some.addColorStop(0, 'rgb(6 14 34 / 0.15)')
  some.addColorStop(0.45, 'rgb(6 14 34 / 0.8)')
  some.addColorStop(0.75, CORES.fundo)
  ctx.fillStyle = some
  ctx.fillRect(0, 0, LARGURA, ALTURA)
}

/** Linhas do campo de futebol, bem apagadas. */
function desenharCampo(ctx: Ctx) {
  const campo = { x: 60, y: 90, largura: LARGURA - 120, altura: ALTURA - 210 }
  const meio = campo.y + campo.altura / 2
  const fim = campo.y + campo.altura
  const area = { largura: 600, altura: 250 }
  const pequena = { largura: 300, altura: 100 }
  const raio = 160
  const penalti = 190
  // Meia-lua: só o arco fora da grande área.
  const angulo = Math.acos((area.altura - penalti) / raio)

  ctx.save()
  ctx.strokeStyle = 'rgb(255 255 255 / 0.08)'
  ctx.fillStyle = 'rgb(255 255 255 / 0.08)'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.rect(campo.x, campo.y, campo.largura, campo.altura)
  ctx.moveTo(campo.x, meio)
  ctx.lineTo(campo.x + campo.largura, meio)
  ctx.moveTo(CENTRO + raio, meio)
  ctx.arc(CENTRO, meio, raio, 0, Math.PI * 2)
  for (const [borda, sentido] of [
    [campo.y, 1],
    [fim, -1],
  ]) {
    ctx.rect(CENTRO - area.largura / 2, borda, area.largura, area.altura * sentido)
    ctx.rect(CENTRO - pequena.largura / 2, borda, pequena.largura, pequena.altura * sentido)
    const marca = borda + penalti * sentido
    const virado = sentido === 1 ? Math.PI / 2 : -Math.PI / 2
    ctx.moveTo(CENTRO + raio * Math.cos(virado - angulo), marca + raio * Math.sin(virado - angulo))
    ctx.arc(CENTRO, marca, raio, virado - angulo, virado + angulo)
  }
  ctx.stroke()
  for (const [x, y] of [
    [CENTRO, meio],
    [CENTRO, campo.y + penalti],
    [CENTRO, fim - penalti],
  ]) {
    ctx.beginPath()
    ctx.arc(x, y, 8, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/** Escudo com brilho atrás e "FutMoleque" embaixo ("Fut" em branco, "Moleque" em dourado). */
function desenharMarca(ctx: Ctx, escudo: HTMLImageElement) {
  const altura = 400
  const largura = (altura * escudo.naturalWidth) / escudo.naturalHeight
  const topo = 105
  const meio = topo + altura / 2

  const brilho = ctx.createRadialGradient(CENTRO, meio, 10, CENTRO, meio, 360)
  brilho.addColorStop(0, 'rgb(240 213 142 / 0.5)')
  brilho.addColorStop(0.4, 'rgb(78 142 246 / 0.22)')
  brilho.addColorStop(1, 'rgb(78 142 246 / 0)')
  ctx.fillStyle = brilho
  ctx.fillRect(CENTRO - 360, meio - 360, 720, 720)

  ctx.save()
  ctx.shadowColor = 'rgb(240 213 142 / 0.55)'
  ctx.shadowBlur = 60
  ctx.drawImage(escudo, CENTRO - largura / 2, topo, largura, altura)
  ctx.restore()

  ctx.font = fonte(900, 76, TITULO)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  const fut = ctx.measureText('Fut').width
  const inicio = CENTRO - (fut + ctx.measureText('Moleque').width) / 2
  const y = topo + altura + 70
  ctx.fillStyle = CORES.branco
  ctx.fillText('Fut', inicio, y)
  ctx.fillStyle = CORES.dourado
  ctx.fillText('Moleque', inicio + fut, y)
}

/** Medidas do conteúdo do cartão, de cima para baixo. */
const MEDIDAS = { selo: 68, depoisDoSelo: 44, alturaDaLinha: 1.04, depoisDoNome: 36, divisoria: 4, depoisDaDivisoria: 40, quando: 50, entreQuandoELocal: 22, local: 46, antesDasPilulas: 52, pilula: 150, entrePilulas: 24 }

function desenharCartao(ctx: Ctx, divulgacao: Divulgacao) {
  const titulo = quebrarTitulo(divulgacao.nome.toUpperCase(), medirCom(ctx, 900, TITULO), { largura: INTERIOR, maior: 108, menor: 64 })
  const linhasDePilulas = Math.ceil(divulgacao.pilulas.length / 2)
  const alturaDoNome = titulo.linhas.length * titulo.tamanho * MEDIDAS.alturaDaLinha
  const alturaDasPilulas = linhasDePilulas * MEDIDAS.pilula + Math.max(0, linhasDePilulas - 1) * MEDIDAS.entrePilulas
  const conteudo =
    MEDIDAS.selo + MEDIDAS.depoisDoSelo + alturaDoNome + MEDIDAS.depoisDoNome + MEDIDAS.divisoria + MEDIDAS.depoisDaDivisoria +
    MEDIDAS.quando + MEDIDAS.entreQuandoELocal + MEDIDAS.local + (linhasDePilulas ? MEDIDAS.antesDasPilulas + alturaDasPilulas : 0)
  const altura = conteudo + 2 * CARTAO.respiro
  const topo = CARTAO.topo + Math.max(0, (CARTAO.base - CARTAO.topo - altura) / 2)

  desenharMoldura(ctx, topo, altura)

  let y = topo + CARTAO.respiro
  desenharSelo(ctx, divulgacao.selo, y)
  y += MEDIDAS.selo + MEDIDAS.depoisDoSelo

  ctx.font = fonte(900, titulo.tamanho, TITULO)
  ctx.fillStyle = CORES.branco
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const alturaDaLinha = titulo.tamanho * MEDIDAS.alturaDaLinha
  titulo.linhas.forEach((linha, i) => ctx.fillText(linha, CENTRO, y + alturaDaLinha * (i + 0.5)))
  y += alturaDoNome + MEDIDAS.depoisDoNome

  desenharDivisoria(ctx, y + MEDIDAS.divisoria / 2)
  y += MEDIDAS.divisoria + MEDIDAS.depoisDaDivisoria

  desenharLinhaComIcone(ctx, ICONES.relogio, divulgacao.quando, y + MEDIDAS.quando / 2, fonte(700, 46, TEXTO), CORES.branco)
  y += MEDIDAS.quando + MEDIDAS.entreQuandoELocal
  desenharLinhaComIcone(ctx, ICONES.local, divulgacao.local, y + MEDIDAS.local / 2, fonte(500, 40, TEXTO), CORES.texto)
  y += MEDIDAS.local + MEDIDAS.antesDasPilulas

  desenharPilulas(ctx, divulgacao.pilulas, y)
}

/** Cartão azul-marinho com sombra, borda dourada e um fio dourado por dentro. */
function desenharMoldura(ctx: Ctx, topo: number, altura: number) {
  ctx.save()
  ctx.shadowColor = 'rgb(0 0 0 / 0.55)'
  ctx.shadowBlur = 70
  ctx.shadowOffsetY = 24
  ctx.fillStyle = 'rgb(13 29 66 / 0.92)'
  ctx.beginPath()
  ctx.roundRect(CARTAO.x, topo, CARTAO.largura, altura, 44)
  ctx.fill()
  ctx.restore()

  ctx.lineWidth = 4
  ctx.strokeStyle = CORES.dourado
  ctx.beginPath()
  ctx.roundRect(CARTAO.x, topo, CARTAO.largura, altura, 44)
  ctx.stroke()
  ctx.lineWidth = 1.5
  ctx.strokeStyle = 'rgb(240 213 142 / 0.28)'
  ctx.beginPath()
  ctx.roundRect(CARTAO.x + 14, topo + 14, CARTAO.largura - 28, altura - 28, 32)
  ctx.stroke()
}

/** Selo dourado com texto preto em maiúsculas espaçadas. */
function desenharSelo(ctx: Ctx, texto: string, topo: number) {
  ctx.font = fonte(800, 30, TEXTO)
  ctx.letterSpacing = '4px'
  const folga = 36
  const cabe = (linha: string) => ctx.measureText(linha).width + 2 * folga <= INTERIOR
  const rotulo = cortarComReticencias(texto.toUpperCase(), cabe)
  const largura = ctx.measureText(rotulo).width + 2 * folga
  ctx.fillStyle = CORES.dourado
  ctx.beginPath()
  ctx.roundRect(CENTRO - largura / 2, topo, largura, MEDIDAS.selo, MEDIDAS.selo / 2)
  ctx.fill()
  ctx.fillStyle = CORES.preto
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // O espaçamento sobra depois da última letra: meio espaço para a esquerda centraliza.
  ctx.fillText(rotulo, CENTRO + 2, topo + MEDIDAS.selo / 2 + 1)
  ctx.letterSpacing = '0px'
}

/** Fio dourado que some nas pontas, com um losango no meio. */
function desenharDivisoria(ctx: Ctx, y: number) {
  const meia = 230
  const fio = ctx.createLinearGradient(CENTRO - meia, 0, CENTRO + meia, 0)
  fio.addColorStop(0, 'rgb(216 178 92 / 0)')
  fio.addColorStop(0.5, CORES.dourado)
  fio.addColorStop(1, 'rgb(216 178 92 / 0)')
  ctx.fillStyle = fio
  ctx.fillRect(CENTRO - meia, y - 1.5, meia * 2, 3)
  ctx.save()
  ctx.translate(CENTRO, y)
  ctx.rotate(Math.PI / 4)
  ctx.fillStyle = CORES.douradoClaro
  ctx.fillRect(-9, -9, 18, 18)
  ctx.restore()
}

/** Ícone dourado e texto, centralizados juntos; o texto é cortado com "…" se não couber. */
function desenharLinhaComIcone(ctx: Ctx, icone: string, texto: string, y: number, estilo: string, cor: string) {
  const tamanhoDoIcone = 44
  const vao = 16
  ctx.font = estilo
  const cabe = (linha: string) => tamanhoDoIcone + vao + ctx.measureText(linha).width <= INTERIOR
  const linha = cortarComReticencias(texto, cabe)
  const largura = tamanhoDoIcone + vao + ctx.measureText(linha).width
  const inicio = CENTRO - largura / 2

  ctx.save()
  ctx.translate(inicio, y - tamanhoDoIcone / 2)
  ctx.scale(tamanhoDoIcone / 24, tamanhoDoIcone / 24)
  ctx.strokeStyle = CORES.dourado
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke(new Path2D(icone))
  ctx.restore()

  ctx.fillStyle = cor
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillText(linha, inicio + tamanhoDoIcone + vao, y + 2)
}

/** Pílulas em duas colunas (a última ocupa a linha inteira quando sobra uma): rótulo dourado e valor em branco. */
function desenharPilulas(ctx: Ctx, pilulas: Pilula[], topo: number) {
  const largura = (INTERIOR - MEDIDAS.entrePilulas) / 2
  pilulas.forEach((pilula, i) => {
    const sozinha = i === pilulas.length - 1 && pilulas.length % 2 === 1
    const x = CARTAO.x + CARTAO.respiro + (i % 2) * (largura + MEDIDAS.entrePilulas)
    const y = topo + Math.floor(i / 2) * (MEDIDAS.pilula + MEDIDAS.entrePilulas)
    desenharPilula(ctx, pilula, x, y, sozinha ? INTERIOR : largura)
  })
}

function desenharPilula(ctx: Ctx, { rotulo, valor }: Pilula, x: number, y: number, largura: number) {
  ctx.fillStyle = 'rgb(255 255 255 / 0.05)'
  ctx.strokeStyle = 'rgb(216 178 92 / 0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x, y, largura, MEDIDAS.pilula, 30)
  ctx.fill()
  ctx.stroke()

  const meio = x + largura / 2
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = fonte(800, 24, TEXTO)
  ctx.letterSpacing = '3px'
  ctx.fillStyle = CORES.dourado
  ctx.fillText(rotulo.toUpperCase(), meio + 1.5, y + 46)
  ctx.letterSpacing = '0px'

  ctx.font = fonte(800, 46, TITULO)
  ctx.fillStyle = CORES.branco
  const cabe = (linha: string) => ctx.measureText(linha).width <= largura - 40
  ctx.fillText(cortarComReticencias(valor, cabe), meio, y + 100)
}

function desenharRodape(ctx: Ctx) {
  ctx.font = fonte(600, 30, TEXTO)
  ctx.letterSpacing = '2px'
  ctx.fillStyle = CORES.suave
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('FutMoleque · peladas organizadas', CENTRO + 1, ALTURA - 70)
  ctx.letterSpacing = '0px'
}

/** Medida do texto numa fonte, para quebrar o nome do jogo. */
function medirCom(ctx: Ctx, peso: number, familia: string) {
  return (texto: string, tamanho: number) => {
    ctx.font = fonte(peso, tamanho, familia)
    return ctx.measureText(texto).width
  }
}
