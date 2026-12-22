import { describe, expect, it } from 'vitest'
import { mesDeAgora, nomeDoMes, periodoDoEndereco, somarMeses } from './periodo.ts'

describe('período do ranking', () => {
  it.each([
    ['', { ano: 2026 }],
    ['ano=2027', { ano: 2027 }],
    ['ano=1999', { ano: 2026 }],
    ['ano=abc', { ano: 2026 }],
    ['mes=2026-12', { ano: 2026, mes: 12 }],
    ['mes=2027-01&ano=2026', { ano: 2027, mes: 1 }],
    ['mes=2026-13', { ano: 2026 }],
    ['mes=1999-05', { ano: 2026 }],
  ])('o endereço "%s" vira %o', (texto, periodo) => {
    expect(periodoDoEndereco(new URLSearchParams(texto), 2026)).toEqual(periodo)
  })

  it('soma meses virando o ano', () => {
    expect(somarMeses({ ano: 2026, mes: 12 }, 1)).toEqual({ ano: 2027, mes: 1 })
    expect(somarMeses({ ano: 2027, mes: 1 }, -1)).toEqual({ ano: 2026, mes: 12 })
    expect(nomeDoMes({ ano: 2027, mes: 3 })).toBe('Março de 2027')
  })

  it('o mês vira à meia-noite de Brasília, não à do UTC', () => {
    expect(mesDeAgora(new Date('2027-01-01T02:59:00Z'))).toEqual({ ano: 2026, mes: 12 })
    expect(mesDeAgora(new Date('2027-01-01T03:00:00Z'))).toEqual({ ano: 2027, mes: 1 })
  })
})
