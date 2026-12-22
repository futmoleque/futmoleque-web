import { describe, expect, it } from 'vitest'
import { isoParaTexto, limitesDoNascimento, MENSAGEM_DO_FORMATO_DO_APELIDO, mascararCelular, mascararData, textoParaIso, validarDados } from './dados.ts'

const hoje = new Date(2026, 11, 18)
const validos = {
  nome: ' Ana Souza ',
  apelido: 'Ana',
  dataNascimento: '20/05/1995',
  celular: '(11) 98765-4321',
  uf: 'SP',
  cidadeId: '3550308',
}

describe('dados do cadastro', () => {
  it('converte para o formato da API', () => {
    expect(validarDados(validos, hoje)).toEqual({
      dados: { ...validos, nome: 'Ana Souza', dataNascimento: '1995-05-20', celular: '11987654321', cidadeId: 3550308, nomeNaCarta: 'apelido' },
      erros: {},
    })
  })

  it('apelido é opcional: vazio vai como null e a carta mostra o nome', () => {
    const { dados } = validarDados({ ...validos, apelido: '  ', nomeNaCarta: 'apelido' }, hoje)
    expect(dados?.apelido).toBeNull()
    expect(dados?.nomeNaCarta).toBe('nome')
  })

  it('guarda a escolha do nome na carta', () => {
    expect(validarDados({ ...validos, nomeNaCarta: 'nome' }, hoje).dados?.nomeNaCarta).toBe('nome')
  })

  it.each(['Zé', 'Ze Moleque', 'Ze-10', 'Zé_10'])('recusa apelido com espaço, acento ou símbolo: %s', (apelido) => {
    expect(validarDados({ ...validos, apelido }, hoje).erros.apelido).toBe(MENSAGEM_DO_FORMATO_DO_APELIDO)
  })

  it('aceita apelido com letras, números e _', () => {
    expect(validarDados({ ...validos, apelido: 'Ze_Moleque10' }, hoje).erros).toEqual({})
  })

  it('não avança com campo obrigatório vazio', () => {
    const { dados, erros } = validarDados({}, hoje)

    expect(dados).toBeNull()
    expect(Object.keys(erros).sort()).toEqual(['celular', 'cidadeId', 'dataNascimento', 'nome', 'uf'])
    expect(erros.nome).toBe('Informe o nome completo.')
  })

  it('limita o calendário a quem tem de 18 a 120 anos', () => {
    expect(limitesDoNascimento(hoje)).toEqual({ min: '1906-12-18', max: '2008-12-18' })
  })

  it.each([
    ['18 anos hoje', '18/12/2008', undefined],
    ['17 anos', '19/12/2008', 'É preciso ter 18 anos ou mais.'],
    ['data que não existe', '31/02/1990', 'Data inválida: use dia/mês/ano.'],
    ['incompleta', '20/05', 'Data inválida: use dia/mês/ano.'],
    ['mais de 120 anos', '01/01/1900', 'Data inválida: use dia/mês/ano.'],
  ])('confere a idade mínima: %s', (_, dataNascimento, erro) => {
    expect(validarDados({ ...validos, dataNascimento }, hoje).erros.dataNascimento).toBe(erro)
  })

  it('recusa apelido com mais de 20 caracteres e celular sem o 9', () => {
    const { erros } = validarDados({ ...validos, apelido: 'Um apelido longo demais', celular: '(11) 8765-4321' }, hoje)

    expect(erros.apelido).toBe('O apelido precisa ter de 2 a 20 caracteres.')
    expect(erros.celular).toBe('Celular inválido: use o DDD e os 9 dígitos.')
  })

  it('mascara a data enquanto digita e converte de e para o calendário', () => {
    expect(mascararData('2005')).toBe('20/05')
    expect(mascararData('20051995x9')).toBe('20/05/1995')
    expect(textoParaIso('20/05/1995')).toBe('1995-05-20')
    expect(textoParaIso('20/05/19')).toBeNull()
    expect(isoParaTexto('1995-05-20')).toBe('20/05/1995')
  })

  it('mascara o celular enquanto digita', () => {
    expect(mascararCelular('11')).toBe('(11')
    expect(mascararCelular('119876')).toBe('(11) 9876')
    expect(mascararCelular('11987654321999')).toBe('(11) 98765-4321')
  })
})
