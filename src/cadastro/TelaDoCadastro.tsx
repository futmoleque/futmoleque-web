import type { ReactNode } from 'react'
import type { HeroProps } from '../componentes/Hero.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

const textos: Record<1 | 2 | 3, Pick<HeroProps, 'texto' | 'metadados'>> = {
  1: {
    texto: (
      <>
        <b>Seus dados</b>, depois <b>posições</b> e <b>atributos</b>.
      </>
    ),
    metadados: [
      ['Passo', '1 de 3'],
      ['Idade', '18+'],
      ['Celular', 'só você vê'],
    ],
  },
  2: {
    texto: (
      <>
        Onde você joga: a <b>posição principal</b> e, se quiser, uma <b>secundária</b>.
      </>
    ),
    metadados: [
      ['Passo', '2 de 3'],
      ['Principal', 'obrigatória'],
      ['Secundária', 'opcional'],
    ],
  },
  3: {
    texto: (
      <>
        Distribua <b>15 pontos</b> entre os 7 <b>atributos</b> da sua carta, até <b>5</b> em cada.
      </>
    ),
    metadados: [
      ['Passo', '3 de 3'],
      ['Pontos', '15 no total'],
      ['Máximo', '5 por atributo'],
    ],
  },
}

/** Telas dos 3 passos do cadastro: mesmo hero ("Monte sua cartinha"), com o texto e os metadados do passo. O 3 tem o cartão extralargo. */
export default function TelaDoCadastro({ passo, children }: { passo: 1 | 2 | 3; children: ReactNode }) {
  const hero: HeroProps = {
    pilula: 'Cadastro do jogador',
    titulo: (
      <>
        Monte sua <em>cartinha</em>.
      </>
    ),
    ...textos[passo],
  }
  return (
    <TelaDeConta hero={hero} largura={passo === 3 ? 'extralarga' : 'larga'}>
      {children}
    </TelaDeConta>
  )
}
