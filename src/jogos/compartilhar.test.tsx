import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { abrir, simularApi } from '../testes/apoio.tsx'
import { congelarRelogio, dadosDoJogo, jogoDoMensal, logar, perfilCompleto } from '../testes/jogos.ts'
import { compartilharImagem, compartilharTexto, copiar } from './compartilhar.ts'

// Sem canvas no jsdom: o PNG é falso; o desenho é conferido no /guia-de-estilo.
vi.mock('./desenhoDaDivulgacao.ts', async (original) => ({
  ...(await original<typeof import('./desenhoDaDivulgacao.ts')>()),
  gerarImagemDeDivulgacao: vi.fn(async () => new Blob(['png'], { type: 'image/png' })),
}))

const erro = (name: string) => Object.assign(new Error(name), { name })

type Simulacao = {
  share?: ReturnType<typeof vi.fn>
  canShare?: ReturnType<typeof vi.fn>
  /** null: navegador sem a Clipboard API. */
  writeText?: ReturnType<typeof vi.fn> | null
  /** Plano B da cópia (textarea + execCommand); o jsdom não tem execCommand. */
  execCommand?: ReturnType<typeof vi.fn>
}

const recusa = (name: string) => vi.fn(async () => Promise.reject(erro(name)))

/** Troca o navigator: com `share` e `canShare` só quando passados; a área de transferência sempre, menos com writeText null. */
function simularNavegador({ share, canShare, writeText = vi.fn(async () => {}), execCommand = vi.fn(() => false) }: Simulacao = {}) {
  vi.stubGlobal('navigator', { ...navigator, share, canShare, clipboard: writeText ? { writeText } : undefined })
  document.execCommand = execCommand as unknown as Document['execCommand']
  return { share, canShare, writeText: writeText!, execCommand }
}

/** Download falso: guarda o nome do arquivo baixado. */
function simularDownload() {
  const baixados: string[] = []
  URL.createObjectURL = vi.fn(() => 'blob:png')
  URL.revokeObjectURL = vi.fn()
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    baixados.push(this.download)
  })
  return baixados
}

afterEach(() => {
  Reflect.deleteProperty(document, 'execCommand')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('compartilhar a imagem', () => {
  const png = new Blob(['png'], { type: 'image/png' })

  it('com o menu do aparelho, manda o PNG e o texto', async () => {
    const { share } = simularNavegador({ share: vi.fn(async () => {}), canShare: vi.fn(() => true) })

    expect(await compartilharImagem(png, 'pelada.png', 'Pelada', 'texto com link')).toBe('compartilhado')
    const dados = share!.mock.calls[0][0]
    expect(dados.text).toBe('texto com link')
    expect(dados.files[0]).toBeInstanceOf(File)
    expect(dados.files[0].name).toBe('pelada.png')
    expect(dados.files[0].type).toBe('image/png')
  })

  it('sem compartilhar arquivos, baixa o PNG e copia o texto', async () => {
    const baixados = simularDownload()
    const { share, writeText } = simularNavegador({ share: vi.fn(), canShare: vi.fn(() => false) })

    expect(await compartilharImagem(png, 'pelada.png', 'Pelada', 'texto com link')).toBe('baixado')
    expect(share).not.toHaveBeenCalled()
    expect(baixados).toEqual(['pelada.png'])
    expect(writeText).toHaveBeenCalledWith('texto com link')
  })

  it('o menu falhou (qualquer erro menos AbortError): baixa e copia o texto pelo plano B', async () => {
    const baixados = simularDownload()
    const { execCommand } = simularNavegador({ share: recusa('NotSupportedError'), canShare: vi.fn(() => true), writeText: recusa('NotAllowedError'), execCommand: vi.fn(() => true) })

    expect(await compartilharImagem(png, 'pelada.png', 'Pelada', 'texto')).toBe('baixado')
    expect(baixados).toEqual(['pelada.png'])
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  it('menu recusado e nenhuma cópia deu: baixa e avisa que o texto não foi', async () => {
    const baixados = simularDownload()
    simularNavegador({ share: recusa('NotAllowedError'), canShare: vi.fn(() => true), writeText: recusa('NotAllowedError') })

    expect(await compartilharImagem(png, 'pelada.png', 'Pelada', 'texto')).toBe('baixadoSemTexto')
    expect(baixados).toEqual(['pelada.png'])
  })

  it('fechar o menu (AbortError) sobe para quem chama, sem baixar', async () => {
    const baixados = simularDownload()
    simularNavegador({ share: vi.fn(async () => Promise.reject(erro('AbortError'))), canShare: vi.fn(() => true) })

    await expect(compartilharImagem(png, 'pelada.png', 'Pelada', 'texto')).rejects.toMatchObject({ name: 'AbortError' })
    expect(baixados).toEqual([])
  })
})

describe('copiar', () => {
  it('pela área de transferência', async () => {
    const { writeText, execCommand } = simularNavegador()
    expect(await copiar('lista')).toBe(true)
    expect(writeText).toHaveBeenCalledWith('lista')
    expect(execCommand).not.toHaveBeenCalled()
  })

  it('Clipboard recusada: copia pelo campo escondido e o tira da página', async () => {
    let copiado = ''
    const execCommand = vi.fn(() => {
      copiado = document.querySelector('textarea')?.value ?? ''
      return true
    })
    simularNavegador({ writeText: recusa('NotAllowedError'), execCommand })

    expect(await copiar('lista')).toBe(true)
    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(copiado).toBe('lista')
    expect(document.querySelector('textarea')).toBeNull()
  })

  it('sem a Clipboard API, vai direto ao campo escondido', async () => {
    const { execCommand } = simularNavegador({ writeText: null, execCommand: vi.fn(() => true) })
    expect(await copiar('lista')).toBe(true)
    expect(execCommand).toHaveBeenCalledWith('copy')
  })

  it('as duas falham: false', async () => {
    simularNavegador({ writeText: recusa('NotAllowedError'), execCommand: vi.fn(() => false) })
    expect(await copiar('lista')).toBe(false)
  })
})

describe('compartilhar texto', () => {
  it('pelo menu do aparelho', async () => {
    const { share, writeText } = simularNavegador({ share: vi.fn(async () => {}) })
    expect(await compartilharTexto('Pelada', 'lista')).toBe('compartilhado')
    expect(share).toHaveBeenCalledWith({ title: 'Pelada', text: 'lista' })
    expect(writeText).not.toHaveBeenCalled()
  })

  it('sem o menu do aparelho, copia', async () => {
    const { writeText } = simularNavegador()
    expect(await compartilharTexto('Pelada', 'lista')).toBe('copiado')
    expect(writeText).toHaveBeenCalledWith('lista')
  })

  it('o menu falhou: copia', async () => {
    const { writeText } = simularNavegador({ share: recusa('NotAllowedError') })
    expect(await compartilharTexto('Pelada', 'lista')).toBe('copiado')
    expect(writeText).toHaveBeenCalledWith('lista')
  })

  it('fechar o menu (AbortError) sobe sem copiar', async () => {
    const { writeText } = simularNavegador({ share: recusa('AbortError') })
    await expect(compartilharTexto('Pelada', 'lista')).rejects.toMatchObject({ name: 'AbortError' })
    expect(writeText).not.toHaveBeenCalled()
  })

  it('nem o menu nem a cópia: naoCopiado', async () => {
    simularNavegador({ share: recusa('TypeError'), writeText: recusa('NotAllowedError') })
    expect(await compartilharTexto('Pelada', 'lista')).toBe('naoCopiado')
  })
})

describe('botões de compartilhar', () => {
  const perfil = { 'GET /contas/perfil': { status: 200, corpo: perfilCompleto } }
  const rotaDoJogo = `/jogos/${jogoDoMensal.id}`
  const jogo = {
    id: jogoDoMensal.id,
    mensalId: jogoDoMensal.mensalId,
    nomeDoMensal: 'Pelada de Domingo',
    tipo: 'mensal',
    dados: dadosDoJogo,
    inicio: '2026-12-20T09:00:00-03:00',
    fim: '2026-12-20T11:00:00-03:00',
    situacao: 'agendado',
    souOrganizador: false,
    codigoConvite: null,
    minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
    jogadores: [
      { id: 'u1', nome: 'Ana', posicao: 'MEI', origem: 'organizador', resposta: 'vou', posicaoNaEspera: null },
      { id: 'u2', nome: 'Bruno', posicao: 'GOL', origem: 'mensalista', resposta: 'vou', posicaoNaEspera: 1 },
    ],
  }

  async function abrirJogo() {
    logar()
    simularApi({ ...perfil, [`GET ${rotaDoJogo}`]: { status: 200, corpo: jogo } })
    abrir(rotaDoJogo)
    await screen.findByRole('heading', { name: 'Pelada de Domingo', level: 1 })
  }

  beforeEach(() => congelarRelogio())

  it('qualquer jogador compartilha a imagem com o link do jogo', async () => {
    const { share } = simularNavegador({ share: vi.fn(async () => {}), canShare: vi.fn(() => true) })
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    await waitFor(() => expect(share).toHaveBeenCalled())
    const dados = share!.mock.calls[0][0]
    expect(dados.files[0].name).toBe('pelada-de-domingo-20-12.png')
    expect(dados.text).toContain(`${window.location.origin}${rotaDoJogo}`)
    expect(dados.text).toContain('Domingo, 20/12 · 09:00 às 11:00')
  })

  it('sem o menu do aparelho, baixa a imagem e avisa que o texto foi copiado', async () => {
    const baixados = simularDownload()
    const { writeText } = simularNavegador()
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    expect(await screen.findByText('Imagem baixada')).toBeDefined()
    expect(baixados).toEqual(['pelada-de-domingo-20-12.png'])
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining(rotaDoJogo))
  })

  it('fechar o menu não mostra erro', async () => {
    const { share } = simularNavegador({ share: vi.fn(async () => Promise.reject(erro('AbortError'))), canShare: vi.fn(() => true) })
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar' }))

    await waitFor(() => expect(share).toHaveBeenCalled())
    await waitFor(() => expect(screen.getByRole('button', { name: 'Compartilhar' })).toHaveProperty('disabled', false))
    expect(screen.queryByText('Não deu para compartilhar')).toBeNull()
  })

  it('lista de jogadores: copia o texto com confirmados e espera e avisa', async () => {
    const { writeText } = simularNavegador()
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar lista de jogadores' }))

    expect(await screen.findByText('Lista copiada')).toBeDefined()
    const texto = writeText.mock.calls[0][0] as string
    expect(texto).toContain('Confirmados (1/14)\n1. Ana')
    expect(texto).toContain('Na espera (1)\n1. Bruno')
  })

  it('lista: o menu do aparelho falhou, copia e avisa "Lista copiada"', async () => {
    const { writeText } = simularNavegador({ share: recusa('NotSupportedError') })
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar lista de jogadores' }))

    expect(await screen.findByText('Lista copiada')).toBeDefined()
    expect(writeText).toHaveBeenCalled()
    expect(screen.queryByText('Não deu para compartilhar')).toBeNull()
  })

  it('lista: Clipboard recusada, copia pelo plano B e avisa "Lista copiada"', async () => {
    simularNavegador({ writeText: recusa('NotAllowedError'), execCommand: vi.fn(() => true) })
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar lista de jogadores' }))

    expect(await screen.findByText('Lista copiada')).toBeDefined()
  })

  it('lista: fechar o menu não avisa nada', async () => {
    const { share, writeText } = simularNavegador({ share: recusa('AbortError') })
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar lista de jogadores' }))

    await waitFor(() => expect(share).toHaveBeenCalled())
    await new Promise((pronto) => setTimeout(pronto, 0))
    expect(writeText).not.toHaveBeenCalled()
    expect(screen.queryByText('Lista copiada')).toBeNull()
    expect(screen.queryByText(/Não deu para/)).toBeNull()
  })

  it('lista: só avisa erro quando a cópia também falha', async () => {
    simularNavegador({ share: recusa('NotSupportedError'), writeText: recusa('NotAllowedError') })
    await abrirJogo()

    fireEvent.click(screen.getByRole('button', { name: 'Compartilhar lista de jogadores' }))

    expect(await screen.findByText('Não deu para copiar a lista')).toBeDefined()
    expect(screen.queryByText('Lista copiada')).toBeNull()
  })

  it('o próximo jogo da página do mensal também compartilha', async () => {
    const { share } = simularNavegador({ share: vi.fn(async () => {}), canShare: vi.fn(() => true) })
    const { data: _data, horarioInicio: _horario, ...dadosDoMensal } = dadosDoJogo
    const mensal = {
      id: jogoDoMensal.mensalId,
      ...dadosDoMensal,
      dataInicio: '2026-12-20',
      precoMensal: 80,
      horarios: [{ id: 'h1', diaDaSemana: 'domingo', horarioInicio: '09:00' }],
      fuso: 'America/Sao_Paulo',
      organizador: 'Ana',
      meuPapel: 'mensalista',
      mensalistas: 12,
      codigoConvite: null,
      proximoJogo: jogoDoMensal,
      ultimosJogos: [],
    }
    logar()
    simularApi({ ...perfil, [`GET /mensais/${mensal.id}`]: { status: 200, corpo: mensal } })
    abrir(`/mensais/${mensal.id}`)

    fireEvent.click(await screen.findByRole('button', { name: 'Compartilhar' }))

    await waitFor(() => expect(share).toHaveBeenCalled())
    expect(share!.mock.calls[0][0].text).toContain(`/jogos/${jogoDoMensal.id}`)
  })
})
