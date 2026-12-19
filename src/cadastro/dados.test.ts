import { describe, expect, it } from 'vitest'
import { mascararCelular, mascararData, validarDados } from './dados.ts'

const hoje = new Date(2026, 11, 18)
const validos = {
  nome: ' Ana Souza ',
  apelido: 'Ana',
  dataNascimento: '20/05/1995',
  celular: '(11) 98765-4321',
  cidade: 'São Paulo',
  uf: 'SP',
  peDominante: 'direito',
}

describe('dados do cadastro', () => {
  it('converte para o formato da API', () => {
    expect(validarDados(validos, hoje)).toEqual({
      dados: { ...validos, nome: 'Ana Souza', dataNascimento: '1995-05-20', celular: '11987654321' },
      erros: {},
    })
  })

  it('não avança com campo obrigatório vazio', () => {
    const { dados, erros } = validarDados({}, hoje)

    expect(dados).toBeNull()
    expect(Object.keys(erros).sort()).toEqual(['apelido', 'celular', 'cidade', 'dataNascimento', 'nome', 'peDominante', 'uf'])
    expect(erros.nome).toBe('Informe o nome completo.')
  })

  it.each([
    ['18 anos hoje', '18/12/2008', undefined],
    ['17 anos', '19/12/2008', 'É preciso ter 18 anos ou mais.'],
    ['data que não existe', '31/02/1990', 'Data inválida: use dia/mês/ano.'],
    ['incompleta', '20/05', 'Data inválida: use dia/mês/ano.'],
  ])('confere a idade mínima: %s', (_, dataNascimento, erro) => {
    expect(validarDados({ ...validos, dataNascimento }, hoje).erros.dataNascimento).toBe(erro)
  })

  it('recusa apelido com mais de 20 caracteres e celular sem o 9', () => {
    const { erros } = validarDados({ ...validos, apelido: 'Um apelido longo demais', celular: '(11) 8765-4321' }, hoje)

    expect(erros.apelido).toBe('O apelido precisa ter de 2 a 20 caracteres.')
    expect(erros.celular).toBe('Celular inválido: use o DDD e os 9 dígitos.')
  })

  it('mascara data e celular enquanto digita', () => {
    expect(mascararData('2005')).toBe('20/05')
    expect(mascararData('20051995x9')).toBe('20/05/1995')
    expect(mascararCelular('11')).toBe('(11')
    expect(mascararCelular('119876')).toBe('(11) 9876')
    expect(mascararCelular('11987654321999')).toBe('(11) 98765-4321')
  })
})
