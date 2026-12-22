import { z } from 'zod'
import type { components } from '../api/esquema.ts'

/** Corpo do passo 1 do cadastro (PUT /contas/perfil/dados), como a API espera. */
export type DadosPessoais = components['schemas']['DadosPessoais']

export const IDADE_MINIMA = 18
const IDADE_MAXIMA = 120

const soDigitos = (texto: string) => texto.replace(/\D/g, '')

/** "20051995" ou "20/05/1995" vira "20/05/1995" enquanto a pessoa digita. */
export function mascararData(texto: string) {
  const d = soDigitos(texto).slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
}

/** "20/05/1995" vira "1995-05-20"; data incompleta ou que não existe vira null. */
export function textoParaIso(texto: string) {
  const [dia, mes, ano] = texto.split('/').map(Number)
  if (!dia || !mes || !ano || ano < 1000) return null
  const data = new Date(Date.UTC(ano, mes - 1, dia))
  const existe = data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia
  return existe ? data.toISOString().slice(0, 10) : null
}

/** "1995-05-20" vira "20/05/1995". */
export const isoParaTexto = (iso: string) => iso.split('-').reverse().join('/')

/** "11987654321" vira "(11) 98765-4321" enquanto a pessoa digita. */
export function mascararCelular(texto: string) {
  const d = soDigitos(texto).slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

/** Data local em "aaaa-mm-dd", o formato do input type="date". */
function iso(data: Date) {
  const doisDigitos = (n: number) => String(n).padStart(2, '0')
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`
}

const anosAtras = (anos: number, hoje: Date) => iso(new Date(hoje.getFullYear() - anos, hoje.getMonth(), hoje.getDate()))

/** Limites do calendário: até 120 anos atrás e, no máximo, quem faz 18 anos hoje. */
export const limitesDoNascimento = (hoje = new Date()) => ({ min: anosAtras(IDADE_MAXIMA, hoje), max: anosAtras(IDADE_MINIMA, hoje) })

const obrigatorio = (mensagem: string) => z.string({ error: mensagem }).trim().min(1, mensagem)
const mensagemDoApelido = 'O apelido precisa ter de 2 a 20 caracteres.'
export const MENSAGEM_DO_FORMATO_DO_APELIDO = 'O apelido aceita só letras sem acento, números e _ (sem espaço).'

/** Regras do passo 1 (RN02 e RN03), as mesmas que a API confere. Converte os campos para o formato da API. */
export function esquemaDosDados(hoje = new Date()) {
  const limites = limitesDoNascimento(hoje)
  return z.object({
    nome: obrigatorio('Informe o nome completo.')
      .min(3, 'O nome completo precisa ter de 3 a 100 caracteres.')
      .max(100, 'O nome completo precisa ter de 3 a 100 caracteres.'),
    apelido: z
      .string()
      .trim()
      .optional()
      .transform((texto) => texto || null)
      .refine((texto) => texto === null || (texto.length >= 2 && texto.length <= 20), mensagemDoApelido)
      .refine((texto) => texto === null || /^[A-Za-z0-9_]+$/.test(texto), MENSAGEM_DO_FORMATO_DO_APELIDO),
    dataNascimento: obrigatorio('Informe a data de nascimento.').transform((texto, contexto) => {
      const iso = textoParaIso(texto)
      if (!iso || iso < limites.min) {
        contexto.addIssue({ code: 'custom', message: 'Data inválida: use dia/mês/ano.' })
        return z.NEVER
      }
      if (iso > limites.max) {
        contexto.addIssue({ code: 'custom', message: `É preciso ter ${IDADE_MINIMA} anos ou mais.` })
        return z.NEVER
      }
      return iso
    }),
    celular: obrigatorio('Informe o celular.')
      .transform(soDigitos)
      .refine((d) => /^[1-9]{2}9\d{8}$/.test(d), 'Celular inválido: use o DDD e os 9 dígitos.'),
    uf: obrigatorio('Escolha a UF.').length(2, 'Escolha a UF.'),
    cidadeId: obrigatorio('Escolha a cidade.').regex(/^\d+$/, 'Escolha a cidade.').transform(Number),
    nomeNaCarta: z.enum(['apelido', 'nome']).optional(),
  })
    // Sem apelido, a carta mostra o nome; com apelido, o padrão é o apelido.
    .transform((dados) => ({ ...dados, nomeNaCarta: dados.apelido === null ? ('nome' as const) : (dados.nomeNaCarta ?? 'apelido') })) satisfies z.ZodType<DadosPessoais, unknown>
}

export type ErrosDosDados = Partial<Record<keyof DadosPessoais, string>>

/** Valida os campos do formulário: devolve o corpo pronto para a API ou a primeira mensagem de cada campo. */
export function validarDados(campos: Record<string, string>, hoje = new Date()) {
  const resultado = esquemaDosDados(hoje).safeParse(campos)
  if (resultado.success) return { dados: resultado.data as DadosPessoais, erros: {} as ErrosDosDados }

  const erros: ErrosDosDados = {}
  for (const problema of resultado.error.issues) {
    const campo = problema.path[0] as keyof DadosPessoais
    erros[campo] ??= problema.message
  }
  return { dados: null, erros }
}
