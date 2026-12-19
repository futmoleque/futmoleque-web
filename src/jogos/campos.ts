import { z } from 'zod'
import { ErroDaApi } from '../api/cliente.ts'
import type { DadosDoJogo, DiaDaSemana } from './api.ts'
import { diaDaSemanaDe, DIAS_DA_SEMANA, DURACOES, rotuloDaDuracao } from './formato.ts'

/** Campos do formulário do jogo (mensal e avulso), como texto enquanto a pessoa edita. */
export type CamposDoJogo = {
  nome: string
  local: string
  data: string
  hora: string
  minuto: string
  duracaoMinutos: string
  jogadoresPorLado: string
  piso: string
  genero: string
  vagas: string
  precoAvulso: string
  precoMensal: string
  intensidade: string
  idadeMinima: number
  idadeMaxima: number
}

export type ErrosDoJogo = Partial<Record<keyof CamposDoJogo | 'horarioInicio', string>>

export const IDADE_MIN = 10
export const IDADE_MAX = 60

export const PISOS = [
  { valor: 'society', rotulo: 'Society' },
  { valor: 'salao', rotulo: 'Salão' },
  { valor: 'grama', rotulo: 'Grama' },
  { valor: 'areia', rotulo: 'Areia' },
  { valor: 'terra', rotulo: 'Terra' },
]

export const GENEROS = [
  { valor: 'masculino', rotulo: 'Masculino' },
  { valor: 'feminino', rotulo: 'Feminino' },
  { valor: 'misto', rotulo: 'Misto' },
]

export const INTENSIDADES = [
  { valor: 'disputado', rotulo: 'Disputado' },
  { valor: 'moderado', rotulo: 'Moderado' },
  { valor: 'lazer', rotulo: 'Lazer' },
]

const doisDigitos = (n: number) => String(n).padStart(2, '0')

export const FORMATOS = Array.from({ length: 11 }, (_, i) => ({ valor: String(i + 1), rotulo: `${i + 1}x${i + 1}` }))
export const HORAS = Array.from({ length: 24 }, (_, i) => ({ valor: doisDigitos(i), rotulo: doisDigitos(i) }))
export const MINUTOS = Array.from({ length: 12 }, (_, i) => ({ valor: doisDigitos(i * 5), rotulo: doisDigitos(i * 5) }))
export const OPCOES_DE_DURACAO = DURACOES.map((minutos) => ({ valor: String(minutos), rotulo: rotuloDaDuracao(minutos) }))

/** Sugestão de vagas: 2 x jogadores por lado + 2 (os reservas). */
export const vagasSugeridas = (porLado: number) => Math.min(60, Math.max(2, 2 * porLado + 2))

/** Hoje no fuso do navegador, em "aaaa-mm-dd". */
export function hoje(agora = new Date()) {
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`
}

/** Próxima data (de hoje em diante) que cai no dia da semana. */
export function proximaData(dia: DiaDaSemana, agora = new Date()) {
  const data = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate())
  while (diaDaSemanaDe(hoje(data)) !== dia) data.setDate(data.getDate() + 1)
  return hoje(data)
}

export const camposVazios = (): CamposDoJogo => ({
  nome: '',
  local: '',
  data: '',
  hora: '20',
  minuto: '00',
  duracaoMinutos: '60',
  jogadoresPorLado: '6',
  piso: 'society',
  genero: 'masculino',
  vagas: String(vagasSugeridas(6)),
  precoAvulso: '',
  precoMensal: '',
  intensidade: '',
  idadeMinima: IDADE_MIN,
  idadeMaxima: IDADE_MAX,
})

const precoEmTexto = (preco: number | string | null | undefined) => (preco == null || preco === '' ? '' : String(preco).replace('.', ','))

/** Campos a partir do que a API devolve. Uma data que já passou (mensal antigo) vira a próxima do mesmo dia da semana. */
export function camposDe(dados: DadosDoJogo, precoMensal?: number | string | null): CamposDoJogo {
  const [hora = '20', minuto = '00'] = dados.horarioInicio.split(':')
  const data = dados.data && dados.data < hoje() ? proximaData(diaDaSemanaDe(dados.data)) : (dados.data ?? '')
  return {
    nome: dados.nome,
    local: dados.local,
    data,
    hora,
    minuto,
    duracaoMinutos: String(dados.duracaoMinutos ?? 60),
    jogadoresPorLado: String(dados.jogadoresPorLado ?? 6),
    piso: dados.piso ?? 'society',
    genero: dados.genero ?? 'masculino',
    vagas: String(dados.vagas ?? ''),
    precoAvulso: precoEmTexto(dados.precoAvulso),
    precoMensal: precoEmTexto(precoMensal),
    intensidade: dados.intensidade ?? '',
    idadeMinima: Number(dados.idadeMinima ?? IDADE_MIN),
    idadeMaxima: Number(dados.idadeMaxima ?? IDADE_MAX),
  }
}

const mensagemDoPreco = 'Use um valor de 0 a 9.999,99 (ex.: 25 ou 25,50).'

/** "25,50" ou "25.5" vira 25.5; vazio vira null. */
const preco = z
  .string()
  .trim()
  .transform((texto, contexto) => {
    if (!texto) return null
    const valor = Number(texto.replace(/\./g, '').replace(',', '.'))
    if (!Number.isFinite(valor) || valor < 0 || valor > 9999.99) {
      contexto.addIssue({ code: 'custom', message: mensagemDoPreco })
      return z.NEVER
    }
    return Math.round(valor * 100) / 100
  })

/** Regras do jogo (as mesmas que a API confere, docs/contrato-jogos.md). Converte para o corpo da API. */
export function esquemaDoJogo(agora = new Date()) {
  return z
    .object({
      nome: z.string().trim().min(3, 'O nome precisa ter de 3 a 60 caracteres.').max(60, 'O nome precisa ter de 3 a 60 caracteres.'),
      local: z.string().trim().min(2, 'O local precisa ter de 2 a 80 caracteres.').max(80, 'O local precisa ter de 2 a 80 caracteres.'),
      data: z
        .string()
        .min(1, 'Escolha o dia.')
        .refine((data) => data >= hoje(agora), 'Escolha uma data de hoje em diante.'),
      hora: z.string(),
      minuto: z.string(),
      duracaoMinutos: z.coerce.number(),
      jogadoresPorLado: z.coerce.number(),
      piso: z.enum(['society', 'salao', 'grama', 'areia', 'terra']),
      genero: z.enum(['masculino', 'feminino', 'misto']),
      vagas: z.coerce.number({ error: 'Informe de 2 a 60 vagas.' }).int('Informe de 2 a 60 vagas.').min(2, 'Informe de 2 a 60 vagas.').max(60, 'Informe de 2 a 60 vagas.'),
      precoAvulso: preco,
      precoMensal: preco,
      intensidade: z.union([z.enum(['disputado', 'moderado', 'lazer']), z.literal('')]),
      idadeMinima: z.number(),
      idadeMaxima: z.number(),
    })
    .transform(({ hora, minuto, precoMensal, intensidade, idadeMinima, idadeMaxima, ...resto }) => {
      const comIdade = idadeMinima > IDADE_MIN || idadeMaxima < IDADE_MAX
      const dados: DadosDoJogo = {
        ...resto,
        horarioInicio: `${hora}:${minuto}`,
        intensidade: intensidade || null,
        idadeMinima: comIdade ? idadeMinima : null,
        idadeMaxima: comIdade ? idadeMaxima : null,
      }
      return { dados, precoMensal }
    })
}

/** Valida os campos: devolve o corpo da API ou os erros por campo. */
export function validarJogo(campos: CamposDoJogo, agora = new Date()) {
  const resultado = esquemaDoJogo(agora).safeParse(campos)
  if (resultado.success) return { ok: true as const, ...resultado.data }
  const erros: ErrosDoJogo = {}
  for (const problema of resultado.error.issues) {
    const campo = problema.path[0] as keyof ErrosDoJogo
    erros[campo] ??= problema.message
  }
  return { ok: false as const, erros }
}

/** Erros por campo do Problem Details ("Jogo.Nome", "Jogo.HorarioInicio", "PrecoMensal") para os campos da tela. */
export function errosDaApi(erro: unknown): ErrosDoJogo {
  if (!(erro instanceof ErroDaApi)) return {}
  const erros: ErrosDoJogo = {}
  for (const [chave, mensagens] of Object.entries(erro.campos)) {
    const nome = chave.split('.').at(-1) ?? chave
    const campo = (nome.charAt(0).toLowerCase() + nome.slice(1)) as keyof ErrosDoJogo
    erros[campo === 'horarioInicio' ? 'hora' : campo] ??= mensagens[0]
  }
  return erros
}

/** Erro que não é de um campo (ex.: 409 do conflito, 403, API fora do ar): vai para a notificação. */
export const temErroDeCampo = (erros: ErrosDoJogo) => Object.keys(erros).length > 0

/** "Todo domingo, a partir de 20/12/2026" (o dia da semana sai da data do 1º jogo). */
export function textoDoMensal(data: string) {
  if (!data) return 'Escolha a data do 1º jogo: o mensal repete toda semana nesse dia.'
  const dia = diaDaSemanaDe(data)
  const artigo = dia === 'sabado' || dia === 'domingo' ? 'Todo' : 'Toda'
  return `${artigo} ${DIAS_DA_SEMANA[dia].toLowerCase()}, a partir de ${data.split('-').reverse().join('/')}`
}
