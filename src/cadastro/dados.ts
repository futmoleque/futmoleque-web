import { z } from 'zod'
import type { components } from '../api/esquema.ts'

/** Corpo do passo 1 do cadastro (PUT /contas/perfil/dados), como a API espera. */
export type DadosPessoais = components['schemas']['DadosPessoais']

export const IDADE_MINIMA = 18

export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const

export const PES = [
  { valor: 'direito', rotulo: 'Direito' },
  { valor: 'esquerdo', rotulo: 'Esquerdo' },
  { valor: 'ambos', rotulo: 'Os dois' },
] as const

const soDigitos = (texto: string) => texto.replace(/\D/g, '')

/** "20051995" ou "20/05/1995" vira "20/05/1995" enquanto a pessoa digita. */
export function mascararData(texto: string) {
  const d = soDigitos(texto).slice(0, 8)
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
}

/** "11987654321" vira "(11) 98765-4321" enquanto a pessoa digita. */
export function mascararCelular(texto: string) {
  const d = soDigitos(texto).slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

/** "20/05/1995" vira "1995-05-20"; data que não existe vira null. */
function dataIso(texto: string) {
  const [dia, mes, ano] = texto.split('/').map(Number)
  if (!dia || !mes || !ano || ano < 1900) return null
  const data = new Date(Date.UTC(ano, mes - 1, dia))
  const existe = data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia
  return existe ? data.toISOString().slice(0, 10) : null
}

function idade(iso: string, hoje: Date) {
  const [ano, mes, dia] = iso.split('-').map(Number)
  const fezAniversario = hoje.getMonth() + 1 > mes || (hoje.getMonth() + 1 === mes && hoje.getDate() >= dia)
  return hoje.getFullYear() - ano - (fezAniversario ? 0 : 1)
}

const obrigatorio = (mensagem: string) => z.string({ error: mensagem }).trim().min(1, mensagem)

/** Regras do passo 1 (RN02 e RN03), as mesmas que a API confere. Converte data e celular para o formato da API. */
export function esquemaDosDados(hoje = new Date()) {
  return z.object({
    nome: obrigatorio('Informe o nome completo.')
      .min(3, 'O nome completo precisa ter de 3 a 100 caracteres.')
      .max(100, 'O nome completo precisa ter de 3 a 100 caracteres.'),
    apelido: obrigatorio('Informe o apelido.')
      .min(2, 'O apelido precisa ter de 2 a 20 caracteres.')
      .max(20, 'O apelido precisa ter de 2 a 20 caracteres.'),
    dataNascimento: obrigatorio('Informe a data de nascimento.')
      .transform((texto, contexto) => {
        const iso = dataIso(texto)
        if (!iso || idade(iso, hoje) > 120) {
          contexto.addIssue({ code: 'custom', message: 'Data inválida: use dia/mês/ano.' })
          return z.NEVER
        }
        if (idade(iso, hoje) < IDADE_MINIMA) {
          contexto.addIssue({ code: 'custom', message: `É preciso ter ${IDADE_MINIMA} anos ou mais.` })
          return z.NEVER
        }
        return iso
      }),
    celular: obrigatorio('Informe o celular.')
      .transform(soDigitos)
      .refine((d) => /^[1-9]{2}9\d{8}$/.test(d), 'Celular inválido: use o DDD e os 9 dígitos.'),
    cidade: obrigatorio('Informe a cidade.')
      .min(2, 'A cidade precisa ter de 2 a 60 caracteres.')
      .max(60, 'A cidade precisa ter de 2 a 60 caracteres.'),
    uf: z.enum(UFS, { error: 'Escolha a UF.' }),
    peDominante: z.enum(['direito', 'esquerdo', 'ambos'], { error: 'Escolha o pé dominante.' }),
  }) satisfies z.ZodType<DadosPessoais, unknown>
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
