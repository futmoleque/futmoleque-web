import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { comecaEm, cronometro, estadoDoRelogio, faltamMinutos, horasEMinutos, type JogoNoRelogio } from './relogio.ts'
import { RelogioCompacto, RelogioDoJogo } from './RelogioDoJogo.tsx'
import { useRelogioDoJogo } from './useRelogioDoJogo.ts'

// Jogo de 20/12/2026, das 09:00 às 11:00 em Brasília (12:00 às 14:00 UTC).
const jogo: JogoNoRelogio = { inicio: '2026-12-20T09:00:00-03:00', fim: '2026-12-20T11:00:00-03:00', situacao: 'agendado' }
const as = (hora: string, dia = '20') => Date.parse(`2026-12-${dia}T${hora}-03:00`)

describe('estado do relógio', () => {
  it('marcado na véspera, começa hoje desde a meia-noite do fuso do jogo', () => {
    expect(estadoDoRelogio(jogo, as('23:59:59', '19'))).toEqual({ fase: 'marcado' })
    expect(estadoDoRelogio(jogo, as('00:00:00'))).toEqual({ fase: 'comecaHoje', faltaParaComecar: 9 * 3_600_000 })
    expect(estadoDoRelogio(jogo, as('06:50:00'))).toEqual({ fase: 'comecaHoje', faltaParaComecar: 130 * 60_000 })
  })

  it('ao vivo entre o início e o fim, encerrado no fim', () => {
    expect(estadoDoRelogio(jogo, as('09:00:00'))).toEqual({ fase: 'aoVivo', decorrido: 0, total: 7_200_000, faltam: 7_200_000 })
    expect(estadoDoRelogio(jogo, as('10:35:30'))).toEqual({ fase: 'aoVivo', decorrido: 5_730_000, total: 7_200_000, faltam: 1_470_000 })
    expect(estadoDoRelogio(jogo, as('11:00:00'))).toEqual({ fase: 'encerrado' })
  })

  it('cancelado fica cancelado, a qualquer hora', () => {
    expect(estadoDoRelogio({ ...jogo, situacao: 'cancelado' }, as('10:00:00'))).toEqual({ fase: 'cancelado' })
  })

  it('escreve o cronômetro, o "começa em" e o "faltam"', () => {
    expect(cronometro(0)).toBe('00:00')
    expect(cronometro(754_999)).toBe('12:34')
    expect(cronometro(95 * 60_000 + 10_000)).toBe('95:10')
    expect([25, 60, 120, 130].map(horasEMinutos)).toEqual(['25 min', '1 h', '2 h', '2 h 10 min'])
    expect(comecaEm(130 * 60_000)).toBe('Começa em 2 h 10 min')
    expect(comecaEm(24 * 60_000 + 30_000)).toBe('Começa em 25 min')
    expect(faltamMinutos(1_470_000)).toBe('faltam 25 min')
    expect(faltamMinutos(30_000)).toBe('falta 1 min')
  })
})

/** O relógio completo e o compacto do mesmo jogo, como na página e na lista. */
function Relogios({ jogo }: { jogo: JogoNoRelogio }) {
  const estado = useRelogioDoJogo(jogo)
  return (
    <>
      <section aria-label="Completo">
        <RelogioDoJogo estado={estado} fimAs="11:00" />
      </section>
      <section aria-label="Compacto">
        <RelogioCompacto estado={estado} />
      </section>
    </>
  )
}

function abrirRelogio(agora: number) {
  vi.useFakeTimers()
  vi.setSystemTime(agora)
  const consultas = new QueryClient()
  const atualizar = vi.spyOn(consultas, 'invalidateQueries')
  render(
    <QueryClientProvider client={consultas}>
      <Relogios jogo={jogo} />
    </QueryClientProvider>,
  )
  return atualizar
}

const passar = (ms: number) => act(() => vi.advanceTimersByTime(ms))
const completo = () => screen.getByRole('region', { name: 'Completo' })
const compacto = () => screen.getByRole('region', { name: 'Compacto' })

describe('relógio na tela', () => {
  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('ao vivo, o cronômetro corre a cada segundo e vira "Encerrado" no fim, buscando as listas de novo', () => {
    const atualizar = abrirRelogio(as('10:58:58'))

    expect(completo().textContent).toContain('AO VIVO')
    expect(completo().textContent).toContain('118:58')
    expect(completo().textContent).toContain('faltam 2 min · fim às 11:00')
    expect(screen.getByRole('progressbar', { name: 'Andamento do jogo' }).getAttribute('value')).toBe(String(118 * 60_000 + 58_000))
    expect(compacto().textContent).toBe('AO VIVO118:58')

    passar(1000)
    expect(compacto().textContent).toContain('118:59')
    passar(61_000)
    expect(completo().textContent).toContain('Encerrado')
    expect(completo().textContent).toContain('Terminou às 11:00')
    expect(compacto().textContent).toBe('Encerrado')
    expect(screen.queryByRole('timer')).toBeNull()
    expect(atualizar).toHaveBeenCalledWith({ queryKey: ['jogos'] })

    // Encerrado, o relógio para: nada mais é buscado.
    atualizar.mockClear()
    passar(10 * 60_000)
    expect(atualizar).not.toHaveBeenCalled()
  })

  it('no dia do jogo mostra "Começa em" atualizando sozinho e vira AO VIVO na hora', () => {
    abrirRelogio(as('06:50:00'))
    expect(compacto().textContent).toBe('Começa em 2 h 10 min')

    passar(2 * 3_600_000)
    expect(compacto().textContent).toBe('Começa em 10 min')

    passar(10 * 60_000)
    expect(compacto().textContent).toBe('AO VIVO00:00')
    passar(65_000)
    expect(compacto().textContent).toBe('AO VIVO01:05')
  })

  it('jogo de outro dia não mostra relógio até a meia-noite do dia dele', () => {
    abrirRelogio(as('23:59:00', '19'))
    expect(compacto().textContent).toBe('')
    expect(completo().textContent).toBe('')

    passar(60_000)
    expect(compacto().textContent).toBe('Começa em 9 h')
  })
})
