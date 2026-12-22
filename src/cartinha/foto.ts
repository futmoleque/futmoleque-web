import { useQuery } from '@tanstack/react-query'
import { api, type Perfil } from '../api/cliente.ts'
import type { CartinhaProps } from './Cartinha.tsx'
import { ROTULOS_DA_CATEGORIA, textoDaCarta } from './notas.ts'
import { recortarPessoa } from './recorte.ts'

/** Lado maior da foto enviada: a cartinha nunca passa disso e o arquivo fica pequeno (bem abaixo de 1 MB). */
const LADO_MAXIMO = 720

/**
 * Foto de quem está logado (GET /contas/perfil/foto, com o JWT), como data URL para o <img>.
 * A versão é o fotoAtualizadaEm do perfil: uma foto nova busca de novo; sem foto, nem busca.
 */
export function useFotoDoPerfil(versao: string | null | undefined) {
  return useQuery({ queryKey: ['foto', versao], queryFn: buscarFoto, enabled: Boolean(versao), staleTime: Infinity })
}

async function buscarFoto() {
  const { data, response } = await api.GET('/contas/perfil/foto', { parseAs: 'blob' })
  return response.ok && data ? lerComoDataUrl(data as Blob) : null
}

/** Foto de outro jogador de um jogo ou mensal meu; a versão é o fotoAtualizadaEm dele (sem foto, nem busca). */
export function useFotoDoJogador(usuarioId: string, versao: string | null | undefined) {
  return useQuery({ queryKey: ['foto', usuarioId, versao], queryFn: () => buscarFotoDoJogador(usuarioId), enabled: Boolean(versao), staleTime: Infinity })
}

async function buscarFotoDoJogador(usuarioId: string) {
  const { data, response } = await api.GET('/jogadores/{usuarioId}/foto', { params: { path: { usuarioId } }, parseAs: 'blob' })
  return response.ok && data ? lerComoDataUrl(data as Blob) : null
}

export function lerComoDataUrl(arquivo: Blob) {
  return new Promise<string>((resolver, falhar) => {
    const leitor = new FileReader()
    leitor.onload = () => resolver(leitor.result as string)
    leitor.onerror = () => falhar(leitor.error)
    leitor.readAsDataURL(arquivo)
  })
}

/**
 * Prepara a foto escolhida: reduz para no máximo 720 px no lado maior e tira o fundo, deixando só a pessoa
 * (recorte.ts). Sai em WebP com transparência (PNG nos navegadores sem WebP). Sem pessoa achada, vai a foto inteira.
 */
export async function prepararFoto(arquivo: File): Promise<Blob> {
  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  tela.getContext('2d', { willReadFrequently: true })!.drawImage(imagem, 0, 0, tela.width, tela.height)
  imagem.close()
  const recortada = await recortarPessoa(tela).catch(() => null)
  return paraBlob(recortada ?? tela)
}

function paraBlob(tela: HTMLCanvasElement) {
  return new Promise<Blob>((resolver, falhar) =>
    tela.toBlob((blob) => (blob ? resolver(blob) : falhar(new Error('Não deu para ler a imagem.'))), 'image/webp', 0.9),
  )
}

/** O que está sendo digitado no passo 1, para a prévia da cartinha. */
export type PreviaDaCarta = { nome: string; apelido: string; nomeNaCarta: NomeNaCarta }
export type NomeNaCarta = 'apelido' | 'nome'

/** Cartinha de quem está logado, com a categoria das partidas. Os campos do passo 1 podem vir da prévia do formulário. */
export function cartinhaDoPerfil(perfil: Perfil, foto: string | null | undefined, previa?: PreviaDaCarta): CartinhaProps {
  const { categoria, partidas } = perfil.cartinha
  const nome = previa?.nome.trim() ?? perfil.dados?.nome ?? ''
  const apelido = previa ? previa.apelido.trim() : perfil.dados?.apelido
  return {
    categoria,
    nomeNaCarta: textoDaCarta(nome, apelido, previa?.nomeNaCarta ?? perfil.dados?.nomeNaCarta),
    posicao: perfil.posicoes?.principal,
    atributos: perfil.atributos,
    foto,
    rodape: `Cartinha ${ROTULOS_DA_CATEGORIA[categoria].toLowerCase()} · ${partidas} ${partidas === 1 ? 'partida' : 'partidas'}`,
  }
}
