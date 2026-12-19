import { z } from 'zod'
import { ErroDaApi } from '../api/cliente.ts'
import type { DadosDoJogo, DiaDaSemana, Mensal } from './api.ts'
import { diaDaSemanaDe, DURACOES, rotuloDaDuracao } from './formato.ts'
import { horariosParaApi, type HorariosDoMensal } from './horarios.ts'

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
  vagas: string
  precoAvulso: string
  precoMensal: string
  intensidade: string
}

export type ErrosDoJogo = Partial<Record<keyof CamposDoJogo | 'horarioInicio', string>>

export const PISOS = [
  { valor: 'society', rotulo: 'Society' },
  { valor: 'salao', rotulo: 'Salão' },
  { valor: 'grama', rotulo: 'Grama' },
  { valor: 'areia', rotulo: 'Areia' },
  { valor: 'terra', rotulo: 'Terra' },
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
  vagas: String(vagasSugeridas(6)),
  precoAvulso: '',
  precoMensal: '',
  intensidade: '',
})

/** Máscara de reais enquanto digita: só os dígitos, com os 2 últimos de centavos ("2550" vira "25,50"); até 9.999,99. */
export function mascaraDeReais(texto: string) {
  const digitos = texto.replace(/\D/g, '').replace(/^0+/, '').slice(0, 6)
  if (!digitos) return ''
  const centavos = digitos.padStart(3, '0')
  const reais = Number(centavos.slice(0, -2)).toLocaleString('pt-BR')
  return `${reais},${centavos.slice(-2)}`
}

const precoEmTexto = (preco: number | string | null | undefined) => (preco == null || preco === '' ? '' : mascaraDeReais(Number(preco).toFixed(2)))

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
    vagas: String(dados.vagas ?? ''),
    precoAvulso: precoEmTexto(dados.precoAvulso),
    precoMensal: precoEmTexto(precoMensal),
    intensidade: dados.intensidade ?? '',
  }
}

/** Campos do mensal (a data é o "Começa em"; o horário de cada jogo fica nos horários). */
export function camposDoMensal(mensal: Mensal): CamposDoJogo {
  const { horarios, dataInicio, ...dados } = mensal
  return camposDe({ ...dados, data: dataInicio, horarioInicio: horarios[0]?.horarioInicio ?? '20:00' }, mensal.precoMensal)
}

/** Corpo do POST e do PUT /mensais: os campos validados, "Começa em" e os horários. */
export function corpoDoMensal({ dados, precoMensal }: { dados: DadosDoJogo; precoMensal: number | null }, horarios: HorariosDoMensal) {
  const { data, horarioInicio: _horario, ...resto } = dados
  return { ...resto, dataInicio: data, precoMensal, horarios: horariosParaApi(horarios) }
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
      vagas: z.coerce.number({ error: 'Informe de 2 a 60 vagas.' }).int('Informe de 2 a 60 vagas.').min(2, 'Informe de 2 a 60 vagas.').max(60, 'Informe de 2 a 60 vagas.'),
      precoAvulso: preco,
      precoMensal: preco,
      intensidade: z.union([z.enum(['disputado', 'moderado', 'lazer']), z.literal('')]),
    })
    .transform(({ hora, minuto, precoMensal, intensidade, ...resto }) => {
      const dados: DadosDoJogo = { ...resto, horarioInicio: `${hora}:${minuto}`, intensidade: intensidade || null }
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

/**
 * Erros por campo do Problem Details ("Jogo.Nome", "Jogo.HorarioInicio", "PrecoMensal") para os campos da tela.
 * "DataInicio" (do mensal) vai para a data; os dos horários do mensal ficam com errosDosHorariosDaApi.
 */
export function errosDaApi(erro: unknown): ErrosDoJogo {
  if (!(erro instanceof ErroDaApi)) return {}
  const erros: ErrosDoJogo = {}
  for (const [chave, mensagens] of Object.entries(erro.campos)) {
    if (/^horarios/i.test(chave)) continue
    const nome = chave.split('.').at(-1) ?? chave
    const campo = (nome.charAt(0).toLowerCase() + nome.slice(1)) as keyof ErrosDoJogo
    erros[CAMPO_NA_TELA[campo] ?? campo] ??= mensagens[0]
  }
  return erros
}

const CAMPO_NA_TELA: Record<string, keyof ErrosDoJogo> = { horarioInicio: 'hora', dataInicio: 'data' }

/** Erro que não é de um campo (ex.: 409 do conflito, 403, API fora do ar): vai para a notificação. */
export const temErroDeCampo = (erros: ErrosDoJogo) => Object.keys(erros).length > 0

