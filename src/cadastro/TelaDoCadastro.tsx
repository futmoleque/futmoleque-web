import type { ReactNode } from 'react'
import type { HeroProps } from '../componentes/Hero.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'

type Passo = 1 | 2 | 3 | 4

const textos: Record<Passo, Pick<HeroProps, 'texto' | 'metadados'>> = {
  1: {
    texto: (
      <>
        <b>Seus dados</b>, depois <b>pé dominante</b>, <b>posições</b> e <b>atributos</b>.
      </>
    ),
    metadados: [
      ['Passo', '1 de 4'],
      ['Idade', '18+'],
      ['Celular', 'só você vê'],
    ],
  },
  2: {
    texto: (
      <>
        Com que perna você chuta: <b>destro</b>, <b>canhoto</b> ou <b>ambidestro</b>.
      </>
    ),
    metadados: [
      ['Passo', '2 de 4'],
      ['Escolha', 'uma opção'],
      ['Muda depois', 'no perfil'],
    ],
  },
  3: {
    texto: (
      <>
        Onde você joga: a <b>posição principal</b> e, se quiser, uma <b>secundária</b>.
      </>
    ),
    metadados: [
      ['Passo', '3 de 4'],
      ['Principal', 'obrigatória'],
      ['Secundária', 'opcional'],
    ],
  },
  4: {
    texto: (
      <>
        Distribua <b>15 pontos</b> entre os 7 <b>atributos</b> da sua carta, até <b>5</b> em cada.
      </>
    ),
    metadados: [
      ['Passo', '4 de 4'],
      ['Pontos', '15 no total'],
      ['Máximo', '5 por atributo'],
    ],
  },
}

/** Telas dos 4 passos do cadastro: mesmo hero ("Monte sua cartinha"), com o texto e os metadados do passo. O 4 tem o cartão extralargo. */
export default function TelaDoCadastro({ passo, children }: { passo: Passo; children: ReactNode }) {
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
    <TelaDeConta hero={hero} largura={passo === 4 ? 'extralarga' : 'larga'}>
      {children}
    </TelaDeConta>
  )
}
